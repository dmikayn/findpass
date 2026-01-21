import { Factory } from 'fishery'
import { PasswordCreationAttributes } from '@interfaces/models/password.interface'
import { faker } from '@faker-js/faker';

const PasswordFactory = Factory.define<PasswordCreationAttributes>(() => ({
    email: faker.internet.email(),
    password: faker.internet.password(),
    accepted: false,
    checked: faker.datatype.boolean(),
    ton_wallet_hex: faker.internet.mac(),
    checked_second_btc: faker.datatype.boolean(),
}))

export default PasswordFactory
