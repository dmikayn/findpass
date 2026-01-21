import { PasswordCreationAttributes } from '@interfaces/models/password.interface'
import passwordFactory from '@database/factories/password.factory'
import config from '@database/seeds/config'

const passwords: Array<PasswordCreationAttributes> = Array(config.users)
    .fill(Number)
    .map(() => {
        const password = passwordFactory.build({})

        return { ...password }
    })

export default {
    model: 'Password',
    data: passwords,
}
