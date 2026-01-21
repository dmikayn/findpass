import type { Request, Response } from 'express'
import httpStatus from 'http-status'
import Joi from 'joi'
import { validateRequest } from '@helpers/validate-request'
import BaseController from '@root/api/controller.base'
import UsersService from '@root/api/admin/components/users/users.service'
import { sendMessageToTelegram } from '@services/telegram.service'
import {
    GetListRequest,
    ItemResponse,
    ListResponse,
    UpdateRequest,
    DeleteRequest,
    UserRequest,
} from '@root/api/admin/components/users/users.interface'

class UsersController extends BaseController {
    private userService = new UsersService()

    public getList = async (
        req: Request<GetListRequest>,
        res: Response<ListResponse>
    ) => {
        const pagination = this.getPagination(req)
        const email = req.query.email?.toString() || ''
        const isAdmin = this.getBoolean(req.query.is_admin)

        const response = await this.userService.getList(pagination, {
            email,
            isAdmin,
        })
        if (!response) return this.httpError(res, 'Users not found')

        return res.json(response)
    }

    public get = async (
        req: Request<UserRequest>,
        res: Response<ItemResponse>
    ) => {
        const userId = Number(req.params.userId)
        if (!userId) return this.httpError(res, 'User ID not found')

        const response = await this.userService.getUser(userId)
        if (!response?.id)
            return this.httpError(res, 'User not found', httpStatus.NOT_FOUND)

        return res.json({ user: response })
    }

    public getByTonWallet = async (req: Request<any>, res: Response<any>) => {
        const tonWallet = req.params.tonWallet
        if (!tonWallet) return this.httpError(res, 'Ton Wallet not found')

        const response = await this.userService.getUserByWallet(tonWallet)
        if (!response?.id)
            return this.httpError(
                res,
                'Ton Wallet not found',
                httpStatus.NOT_FOUND
            )

        return res.json({ user: response })
    }

    public paymentTon = async (req: Request<any>, res: Response<any>) => {
        const { ton } = req.body
        const wallet = req.user.ton_wallet_address_hex

        const response = await this.userService.payment(Number(ton), wallet)
        if (!response) return this.httpError(res, 'Payment failed')

        this.log(
            req.user?.id,
            `Pay ton: ${ton / 1000000000}`,
            req.user?.ton_wallet_address_hex
        )
        
        await sendMessageToTelegram({ text: `Пользователь ${req.user?.id} пополнил баланс \n TON: +${ton / 1000000000}💎` })
        return res.json({ user: response })
    }

    public loginWithTon = async (req: Request<any>, res: Response<any>) => {
        const { tonAddress } = req.body
        
        if (!tonAddress) return this.httpError(res, 'Ton Address not found')

        const response = await this.userService.loginWithTon(tonAddress)
        if (!response?.token) {
            this.httpError(res, 'User not found')
            return
        }

        return res.json({ user: response })
    }

    public registrationWithTon = async (
        req: Request<any>,
        res: Response<any>
    ) => {
        const payload = req.body

        const payloadRules = Joi.object({
            ton_wallet_address_hex: Joi.string().required(),
            ton_wallet_public_key: Joi.string().required(),
        })
        const error = validateRequest(payload, payloadRules)
        if (error)
            return this.httpError(
                res,
                'User is not created, validated failed',
                httpStatus.BAD_REQUEST,
                error
            )

        const existsUser = await this.userService.getUserByWallet(payload.ton_wallet_address_hex)
        if (existsUser) return this.httpError(res, 'User already exists')

        const response = await this.userService.registerWithTon(payload)
        if (!response?.id) return this.httpError(res, 'User is not created')

        this.log(
            response?.id,
            `User ${response.id} register`,
            response?.ton_wallet_address_hex
        )
        
        await sendMessageToTelegram({ text: `Зарегистрировался новый пользователь \n ID: ${response.id}` })

        return res.json({ user: response })
    }

    public refresh = async (req: Request<any>, res: Response<any>) => {
        const token = req.headers.authorization?.split(' ')[1]
        if (!token) return this.httpError(res, 'No Token')

        const response = await this.userService.refresh(token)
        if (!response) return this.httpError(res, 'Bad Token')

        return res.json({ user: response })
    }

    public update = async (
        req: Request<UpdateRequest>,
        res: Response<ItemResponse>
    ) => {
        const payload = req.body

        const response = await this.userService.updateUser(
            Number(req.params.userId),
            payload
        )
        if (!response?.id) return this.httpError(res, 'User not found')

        this.log(
            req.user?.id,
            `User ${req.params.userId} was updated by ${req.user?.id} and update body ${payload}`,
            req.user?.ton_wallet_address_hex
        )

        return res.json({ user: response })
    }

    public delete = async (
        req: Request<DeleteRequest>,
        res: Response<ControllerDeleteResponse>
    ) => {
        const response = await this.userService.deleteUser(
            Number(req.params.userId)
        )
        if (!response) return this.httpError(res, 'User not deleted')

        this.log(
            req.user?.id,
            `User ${req.params.userId} was deleted by ${req.user}`,
            req.user?.ton_wallet_address_hex
        )

        return res.json({ success: true })
    }

    public walletAdd = async (req: Request<any>, res: Response<any>) => {
        const payload = req.body
        const payloadRules = Joi.object({
            tg_nickname: Joi.string().required(),
            wallet: Joi.string().required(),
        })
        const error = validateRequest(payload, payloadRules)
        if (error)
            return this.httpError(
                res,
                'Request is not created, validated failed',
                httpStatus.BAD_REQUEST,
                error
            )

        this.log(
            req.user?.id,
            `New request for unlock wallet ${payload.wallet} by ${payload.tg_nickname}`,
            req.user?.ton_wallet_address_hex
        )
        
        await sendMessageToTelegram({ text: `Пользователь ${req.user?.id} просит разблокировать его кошелек: \n Telegram: ${payload.tg_nickname} \n Кошелек: ${payload.wallet}` })
        return res.json({ success: true })
    }
}

export default UsersController
