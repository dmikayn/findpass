import BaseController from '@root/api/controller.base'
import PasswordsService from '@root/api/admin/components/passwords/passwords.service'
import {
    CreateRequest,
    GetListRequest,
    ItemResponse,
    ListResponse,
    ListResponseMyListOnly,
} from '@root/api/admin/components/passwords/passwords.interface'
import type { Request, Response } from 'express'
import Joi from 'joi'
import { validateRequest } from '@helpers/validate-request'
import httpStatus from 'http-status'

class PasswordsController extends BaseController {
    private passwordService = new PasswordsService()

    public getList = async (
        req: Request<GetListRequest>,
        res: Response<ListResponse>
    ) => {
        const pagination = this.getPagination(req)
        const email = req.query.email?.toString() || ''
        const password = req.query.password?.toString() || ''
        const checked = req.query.checked?.toString() || ''
        const accepted = req.query.accepted?.toString() || ''

        const response = await this.passwordService.getList(pagination, {
            email,
            password,
            checked,
            accepted,
        })
        if (!response) return this.httpError(res, 'Passwords not found')

        return res.json(response)
    }

    public getMyList = async (
        req: Request<GetListRequest>,
        res: Response<ListResponseMyListOnly>
    ) => {
        const pagination = this.getPagination(req)
        const wallet = req.user.ton_wallet_address_hex ?? ''

        const response = await this.passwordService.getMyList(
            pagination,
            wallet
        )
        if (!response) return this.httpError(res, 'Passwords not found')
        
        return res.json(response)
    }
    
    public updateSixty = async (req: Request<any>, res: Response<any>) => {
        const payload = req.body
        const btcWalletNumber = req.query.btc_wallet_number?.toString() || ''
        
        const updatePass = await this.passwordService.updatePassValidation(
            payload, btcWalletNumber
        )
        if (!updatePass) return this.httpError(res, 'Passwords not found')
        
        return res.json({ message: 'successful' })
    }

    public getSixty = async (
        req: Request<GetListRequest>,
        res: Response<ListResponse>
    ) => {
        const pagination = this.getPagination(req)
        const btcWalletNumber = req.query.btc_wallet_number?.toString() || ''
        
        const response = await this.passwordService.getSixty(pagination, btcWalletNumber)
        if (!response) return this.httpError(res, 'Passwords not found')

        return res.json(response)
    }

    public createPassword = async (
        req: Request<CreateRequest>,
        res: Response<ItemResponse>
    ) => {
        const payload = req.body
        const email = req.user.email ?? ''
        const wallet = req.user.ton_wallet_address_hex ?? ''
        
        const payloadRules = Joi.object({
            password: Joi.string().required(),
        })
        const error = validateRequest(payload, payloadRules)
        if (error)
            return this.httpError(
                res,
                'Password is not created, validated failed',
                httpStatus.BAD_REQUEST,
                error
            )

        const checkPass = await this.passwordService.checkPass(payload.password)
        if (checkPass) return this.httpError(res, 'Такой пароль уже есть')

        const response = await this.passwordService.create(
            payload,
            email,
            wallet
        )
        if (!response)
            return this.httpError(res, 'Пароль не добавлен, проверьте баланс')

        return res.json({ password: response })
    }

    public createPasswordRandom = async (
        req: Request<any>,
        res: Response<any>
    ) => {
        const wallet = req.user.ton_wallet_address_hex || ''
        const payload = req.body

        if (!payload.multiply) return this.httpError(res, 'Multiply not found')
        if (payload.multiply > 100) {
            const payedCheck = await this.passwordService.payedCheck(req.user)
            if (!payedCheck) {
                return this.httpError(res, 'Что бы использовать множитель, надо купить попыток на любую сумму')
            }
        }
        
        const response = await this.passwordService.bulkSequentialCreate(payload, wallet)
        if (response?.message && response.success === false)
            return this.httpError(res, `${response?.message}`)
        //@ts-ignore
        return res.json({ password: { message: `Было добавлено ${payload.multiply} попыток` }})
    }
}

export default PasswordsController
