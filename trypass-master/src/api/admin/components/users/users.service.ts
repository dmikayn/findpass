import BaseService from '@root/api/service.base'
import { ListResponse, PaginationProps } from '@interfaces/api'
import { FindAndCountOptions, Op } from 'sequelize'
import { findWithPaginate } from '@helpers/database'
import {
    EditPayload,
    FilterProps,
    JwtUpdatedPayload,
} from '@root/api/admin/components/users/users.interface'
import { UsersAttributes } from '@interfaces/models/users.interface'
import * as jwt from 'jsonwebtoken'
import * as process from 'process'
import { createJWT, createRefresh } from '@helpers/jwt'
import Predel from '@services/predel'

class UsersService extends BaseService {
    private predelService = new Predel()

    public async getList(
        pagination: PaginationProps,
        filters: FilterProps
    ): Promise<ListResponse<UsersAttributes>> {
        const { email, isAdmin } = filters
        const options: FindAndCountOptions = {
            ...pagination,
            where: {
                ...(email && { email: { [Op.iLike]: `%${email}%` } }),
                ...(isAdmin && { is_admin: isAdmin }),
            },
            order: [['id', 'ASC']],
        }

        return await findWithPaginate(this.models.Users.scope('list'), options)
    }

    public async getUser(userId: number): Promise<UsersAttributes> {
        return await this.models.Users.scope('list').findOne({
            where: { id: userId },
        })
    }

    public async getUserByWallet(tonAddress: string) {
        return await this.models.Users.scope('ton').findOne({
            where: { ton_wallet_address_hex: tonAddress },
        })
    }

    public async payment(ton: number, wallet: string) {
        const user = await this.predelService.plusTon(wallet, ton)
        if (!user) return null

        return user
    }

    public async loginWithTon(tonAddress: string) {
        const user = await this.models.Users.findOne({
            where: { ton_wallet_address_hex: tonAddress },
        })
        if (!user) return null

        const token = createJWT(user.id, user.ton_wallet_address_hex)
        const refreshToken = createRefresh(user.id, user.ton_wallet_address_hex)
        
        const payed = await this.models.UserLog.findOne({
            where: {
                user_id: user.id,
                log_message: { [Op.iLike]: `%Pay ton%` }
            }
        })

        return {
            predel: user.predel,
            token,
            refreshToken,
            payed: !!payed
        }
    }

    public async registerWithTon(payload: any) {
        const user = await this.models.Users.create({
            ton_wallet_address_hex: payload.ton_wallet_address_hex,
            ton_wallet_public_key: payload.ton_wallet_public_key,
        })
        if (!user) return null

        return user
    }

    public async uniqueEmail(email: string): Promise<boolean> {
        return !!(await this.models.Users.findOne({ where: { email: email } }))
    }

    public async updateUser(
        userId: number,
        payload: EditPayload
    ): Promise<UsersAttributes | null> {
        const user = await this.models.Users.findByPk(userId)
        if (!user) return null

        await user.update(payload)
        await user.save

        return user
    }

    public async deleteUser(userId: number): Promise<boolean> {
        return !!(await this.models.Users.destroy({ where: { id: userId } }))
    }

    public async refresh(token: string) {
        const jwtVerify = jwt.verify(String(token), `${process.env.JWT_SECRET}`)
        const decodedToken = jwtVerify as JwtUpdatedPayload

        if (!decodedToken.user_id) return null

        const user = await this.models.Users.findOne({
            where: { id: decodedToken.user_id },
        })

        if (user) {
            const token = createJWT(user.id, user.ton_wallet_address_hex)
            const refreshToken = createRefresh(user.id, user.ton_wallet_address_hex)
            const { crypted_password, salt, ...rest } = user.dataValues // Убираем crypted_password из выдачи
            return {
                token,
                refreshToken,
                ...rest,
            }
        }
        return null
    }
}

export default UsersService
