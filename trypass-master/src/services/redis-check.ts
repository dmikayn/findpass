import { redisClient } from '@root/redis/redisClient';
import { printLine } from '@helpers/print';
import DB from '@database/connect'; // Импортируем подключение к базе данных
import PasswordsService from '@root/api/admin/components/passwords/passwords.service';

export const initializeRedisData = async () => {
	try {
		// Проверяем, есть ли данные в Redis
		const keys = await redisClient.keys('user:*:total');
		if (keys.length === 0) {
			printLine('No data found in Redis. Initializing...');
			
			// Получаем всех пользователей из базы данных через DB.models
			const users = await DB.models.Users.findAll({});
			
			// Создаем экземпляр сервиса паролей
			const passwordService = new PasswordsService();
			
			// Для каждого пользователя инициализируем данные в Redis
			for (const user of users) {
				const walletAddress = user.ton_wallet_address_hex;
				if (walletAddress) {
					// TODO Возможно в будущем замедление работы сервиса, переделать на bulk
					await passwordService.initializeUserDataForRedis(walletAddress);
				}
			}
			
			printLine('Redis data initialization completed.')
		} else {
			printLine('Redis data already exists. Skipping initialization.');
		}
	} catch (error) {
		printLine(`Error initializing Redis data: ${error}`)
	}
};