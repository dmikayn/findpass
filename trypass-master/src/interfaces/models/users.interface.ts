import { BaseAttributes } from '@interfaces/models/base.interface'
import type { Model, ModelStatic, Optional } from 'sequelize'

export interface UsersAttributes extends BaseAttributes {
    salt: string | null
    crypted_password: string | null
    email: string | null
    is_admin: boolean
    predel: number
    ton_wallet_address_hex: string | null
    ton_wallet_public_key: string | null
}

export interface UsersCreationAttributes
    extends Optional<UsersAttributes, 'id' | 'created_at' | 'updated_at'> {}

export interface UsersInstance
    extends Model<UsersAttributes, UsersCreationAttributes>,
        UsersAttributes {}

export interface UsersModel extends ModelStatic<UsersInstance> {}
