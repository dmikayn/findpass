import dayjs from 'dayjs'
import jwt from 'jsonwebtoken'

import config from '@config/index'

import type { JWT } from '@interfaces/jwt'

export const decrypt = (token: string): JWT | null => {
    try {
        const data: JWT = jwt.verify(token, config.jwtSecret) as JWT
        if (data.user_id) {
            return data
        }
    } catch (_) {
        return null
    }

    return null
}

export const encrypt = (payload: JWT): string => {
    return jwt.sign(payload, config.jwtSecret)
}

const getTimeStamp = () => dayjs().unix()

export const createJWT = (
    userId: number,
    walletAddress: string,
    ttl: number = config.jwtTTL
): string =>
    encrypt({
        user_id: userId,
        walletAddress: walletAddress,
        expires_at: getTimeStamp() + ttl,
    })

export const createRefresh = (userId: number, walletAddress: string): string =>
    encrypt({
        user_id: userId,
        walletAddress: walletAddress,
        expires_at: getTimeStamp() + config.refreshTokenTTL,
    })
