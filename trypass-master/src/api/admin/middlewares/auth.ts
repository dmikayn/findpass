import type { NextFunction, Request, Response } from 'express'
import { httpError } from '@helpers/errors'
import { decrypt } from '@helpers/jwt'
import dayjs from 'dayjs'
import httpStatus from 'http-status'
import type { UsersAttributes } from '@interfaces/models/users.interface'
import UsersService from '@services/users.service'

interface CheckPermissionsResponse {
    code: number
    message: string
    user?: UsersAttributes
}

const usersService = new UsersService()

const checkPermissions = async (
    authorization: string
): Promise<CheckPermissionsResponse> => {
    const unauthorizedResponse = {
        code: httpStatus.UNAUTHORIZED,
        message: 'Access denied',
    }

    if (!authorization) return unauthorizedResponse

    const timestamp = dayjs().unix()
    const token = authorization.split(' ')[1] // Bearer <token>

    try {
        const result = decrypt(token)
        if (!result || result.expires_at < timestamp)
            return unauthorizedResponse

        const userData = await usersService.getUserById(result.user_id)

        if (!userData?.dataValues.id) return unauthorizedResponse
        if (!userData?.is_admin) return unauthorizedResponse

        return {
            code: httpStatus.OK,
            message: '',
            user: userData,
        }
    } catch (error) {
        return unauthorizedResponse
    }
}

export const auth = async (
    req: Request<any>,
    res: Response,
    next: NextFunction
) => {
    const permissions = await checkPermissions(
        String(req.headers?.authorization)
    )
    if (permissions.code !== httpStatus.OK)
        return httpError(res, permissions.message, permissions.code)

    req.user = permissions.user

    return next()
}
