import BaseService from '@root/api/service.base'
import { ListResponse, PaginationProps } from '@interfaces/api'
import { PasswordAttributes } from '@interfaces/models/password.interface'
import {
    BulkCreatePayload,
    CreatePayload,
    FilterProps,
    PayloadSixty,
} from '@root/api/admin/components/passwords/passwords.interface'
import { FindAndCountOptions, Op } from 'sequelize'
import { findWithPaginate } from '@helpers/database'
import { printLine } from '@helpers/print'
import Predel from '@services/predel'
import { redisClient } from '@root/redis/redisClient';

class PasswordsService extends BaseService {
    private predelService = new Predel()
    
    private lastGeneratedNumber = 0;
    private redisCounterKey = 'last_generated_password_number';
    
    constructor() {
        super();
        this.initializeCounter();
    }
    
    private async initializeCounter(): Promise<void> {
        // При инициализации пытаемся получить последнее значение из Redis
        const storedValue = await redisClient.get(this.redisCounterKey);
        this.lastGeneratedNumber = storedValue ? parseInt(storedValue, 10) : 0;
    }
    
    public async initializeUserDataForRedis(walletAddress: string): Promise<void> {
        // Получаем общее количество паролей
        const totalPasswords = await this.models.Password.count({
            where: { ton_wallet_hex: walletAddress },
        });
        
        // Получаем количество непроверенных паролей
        const uncheckedPasswords = await this.models.Password.count({
            where: {
                ton_wallet_hex: walletAddress,
                checked: false,
                checked_second_btc: false,
            },
        });
        
        // Сохраняем данные в Redis
        await redisClient.set(`user:${walletAddress}:total`, totalPasswords);
        await redisClient.set(`user:${walletAddress}:unchecked`, uncheckedPasswords);
        
        printLine(`Initialized Redis data for user: ${walletAddress}`)
    }

    public async getList(
        pagination: PaginationProps,
        filters: FilterProps
    ): Promise<ListResponse<PasswordAttributes>> {
        const { checked, accepted, email, password } = filters
        const options: FindAndCountOptions = {
            ...pagination,
            where: {
                ...(email && { email: { [Op.iLike]: `%${email}%` } }),
                ...(password && { password: { [Op.iLike]: `%${password}%` } }),
                ...(checked && { checked }),
                ...(accepted && { accepted }),
            },
            order: [['id', 'ASC']],
        }

        return await findWithPaginate(
            this.models.Password.scope('list'),
            options
        )
    }

    public async getMyList(
        pagination: PaginationProps,
        wallet: string,
        checked?: boolean,
        checked_second_btc?: boolean,
    ): Promise<any> {
        const options: FindAndCountOptions = {
            ...pagination,
            where: {
                ...(wallet && {
                    ton_wallet_hex: { [Op.iLike]: `%${wallet}%` },
                }),
                ...(checked !== undefined && {
                    checked: checked,
                }),
                ...(checked_second_btc !== undefined && {
                    checked_second_btc: checked_second_btc,
                }),
            },
            order: [['id', 'DESC']],
        }

        return await findWithPaginate(this.models.Password.scope('list'), options)
    }
    
    public async updatePassValidation(payload: PayloadSixty, btcWalletNumber: string) {
        try {
            const { items } = payload;
            let updatedCount = 0;
            
            for (const item of items) {
                const { id } = item;
                const passwordRecord = await this.models.Password.findOne({ where: { id } });
                if (passwordRecord) {
                    if (btcWalletNumber === '1') {
                        await passwordRecord.update({ checked_second_btc: true });
                    }
                    if (btcWalletNumber === '') {
                        await passwordRecord.update({ checked: true });
                    }
                    
                    // Обновляем данные в Redis
                    const walletAddress = passwordRecord.ton_wallet_hex;
                    await redisClient.decr(`user:${walletAddress}:unchecked`);
                    
                    // Получаем текущие значения total и unchecked
                    const total = await redisClient.get(`user:${walletAddress}:total`) || '0';
                    const unchecked = await redisClient.get(`user:${walletAddress}:unchecked`) || '0';
                    
                    // Отправляем уведомление через Redis Pub/Sub
                    redisClient.publish(`user:${walletAddress}:updates`, JSON.stringify({
                        type: 'checked',
                        password: passwordRecord.password,
                        total: parseInt(total, 10),
                        unchecked: parseInt(unchecked, 10),
                    }));
                    
                    updatedCount++;
                }
            }
            
            return {
                success: true,
                message: `Records updated successfully. Updated ${updatedCount} records.`,
            };
        } catch (error: any) {
            return { success: false, message: error.message };
        }
    }

    public async getSixty(
        pagination: PaginationProps,
        btcWalletNumber: string
    ): Promise<ListResponse<PasswordAttributes>> {
        const options: FindAndCountOptions = {
            ...pagination,
            where: {
                email: {
                    [Op.ne]: 'test@example.com',
                },
                ...(btcWalletNumber ? { checked_second_btc: false } : { checked: false }),
            },
            order: [['id', 'ASC']],
        }

        const userResponse = await findWithPaginate(
            this.models.Password.scope('sixty'),
            options
        )

        const emailTest = 'test@example.com'
        if (!userResponse.items.length) {
            const options: FindAndCountOptions = {
                ...pagination,
                where: {
                    checked: false,
                    ...(emailTest && { email: { [Op.iLike]: `%${emailTest}%` } }),
                },
                order: [['id', 'ASC']],
            }
            
            return await findWithPaginate(
                this.models.Password.scope('sixty'),
                options
            )
        }
        
        return userResponse
    }

    public async checkPass(password: string) {
        const passwordCheck = await this.models.Password.findOne({
            where: {
                password: password,
            },
        })
        if (passwordCheck) return true
    }
    
    public async create(
        payload: CreatePayload,
        email: string,
        wallet: string
    ): Promise<any> {
        if (!wallet) return null;
        
        const check = await this.predelService.minusOne(wallet);
        if (!check) return null;
        
        const updatedPayload = {
            email: email,
            password: payload.password,
            ton_wallet_hex: wallet,
        };
        
        const password = await this.models.Password.create(updatedPayload);
        if (!password) return null;
        
        // Обновляем данные в Redis
        await redisClient.incr(`user:${wallet}:total`);
        await redisClient.incr(`user:${wallet}:unchecked`);
        
        // Получаем текущие значения total и unchecked
        const total = await redisClient.get(`user:${wallet}:total`) || '0';
        const unchecked = await redisClient.get(`user:${wallet}:unchecked`) || '0';
        
        // Отправляем уведомление через Redis Pub/Sub
        redisClient.publish(`user:${wallet}:updates`, JSON.stringify({
            type: 'created',
            password: password.password,
            total: parseInt(total, 10),
            unchecked: parseInt(unchecked, 10),
        }));
        
        return password;
    }
    
    public async bulkSequentialCreate(
        payload: BulkCreatePayload,
        wallet: string,
    ): Promise<{ message: string, success?: boolean } | void> {
        try {
            const check = await this.predelService.minusMore(wallet, payload.multiply);
            if (check && 'message' in check) {
                return { message: check.message, success: false };
            }
            
            // Генерация уникальных паролей
            const sequentialPasswords = await this.generateSequentialPasswords(payload.multiply);
            
            // Создание массива объектов для bulkCreate
            const passwords = sequentialPasswords.map((password) => ({
                email: '',
                password: password,
                ton_wallet_hex: wallet,
            }));
            
            // Массовое создание записей в базе данных
            await this.models.Password.bulkCreate(passwords);
            
            // Обновляем данные в Redis
            await redisClient.incrby(`user:${wallet}:total`, payload.multiply);
            await redisClient.incrby(`user:${wallet}:unchecked`, payload.multiply);
            
            // Публикуем обновления через Redis Pub/Sub
            redisClient.publish(`user:${wallet}:updates`, JSON.stringify({
                type: 'bulk_created',
                total: parseInt(await redisClient.get(`user:${wallet}:total`) || '0', 10),
                unchecked: parseInt(await redisClient.get(`user:${wallet}:unchecked`) || '0', 10),
            }));
            
            return { message: `Successfully created ${payload.multiply} passwords` };
        } catch (error: any) {
            //eslint-disable-next-line no-console
            console.error('Error in bulkRandomCreate:', error);
            throw error;
        }
    }
    
    public async payedCheck(user: any) {
        return !!(await this.models.UserLog.findOne({
            where: {
                user_id: user.id,
                log_message: { [Op.iLike]: `%Pay ton%` }
            }
        }))
    }
    
    private async generateSequentialPasswords(count: number): Promise<string[]> {
        const passwords: string[] = [];
        
        // Атомарно увеличиваем счетчик в Redis
        const newCounter = await redisClient.incrby(this.redisCounterKey, count);
        this.lastGeneratedNumber = newCounter - count; // Начальное значение для этого запроса
        
        for (let i = 1; i <= count; i++) {
            passwords.push((this.lastGeneratedNumber + i).toString());
        }
        
        return passwords;
    }
}

export default PasswordsService
