import crypto from 'crypto'

export const getCryptedPassword = (salt: string, password: string) => {
    return crypto
        .createHash('sha1')
        .update(`--${salt}--${password}--`)
        .digest('hex')
}

export const generateSalt = (length = 32): string => {
    const characters =
        'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    let salt = ''

    for (let i = 0; i < length; i++) {
        salt += characters.charAt(Math.floor(Math.random() * characters.length))
    }

    return salt
}
