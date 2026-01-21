import dayjs from 'dayjs'
import { Factory } from 'fishery'

import { faker } from '@faker-js/faker'

import type { UsersCreationAttributes } from '@interfaces/models/users.interface'

const usersFactory = Factory.define<UsersCreationAttributes>(() => ({
    email: faker.internet.email(),
    created_at: dayjs().toDate(),
    salt: '123321salt123321',
    crypted_password: '7295e561255197d800cb1f573b943d477f83d3c0',
    is_admin: false,
    predel: 666,
    ton_wallet_address_hex: '0:123890t7asdgbkh2g1893tygasd',
    ton_wallet_public_key: 'ljb0ubqfoanxfldnb1;l23',
}))

export default usersFactory
