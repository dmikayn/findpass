import usersFactory from '@database/factories/users.factory'

import config from './config'
import { UsersCreationAttributes } from '@interfaces/models/users.interface'

const users: Array<UsersCreationAttributes> = Array(config.users)
    .fill(Number)
    .map(() => {
        const user = usersFactory.build({})

        return { ...user }
    })

export default {
    model: 'Users',
    data: users,
}
