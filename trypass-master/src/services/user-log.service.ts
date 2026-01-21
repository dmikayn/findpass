import DB from '@database/connect'

export const Log = (
    userId: number | undefined,
    message: string,
    wallet: string | undefined
) => {
    const { UserLog } = DB.models

    UserLog.create({
        user_id: userId ?? '',
        log_message: message,
        wallet: wallet ?? '',
    })
}
