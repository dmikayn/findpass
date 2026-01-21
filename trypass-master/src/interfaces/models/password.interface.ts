import type { BaseAttributes } from '@interfaces/models/base.interface'
import type { Model, ModelStatic, Optional } from 'sequelize'

export interface PasswordAttributes extends BaseAttributes {
    email: string | undefined
    password: string
    checked: boolean
    accepted: boolean
    ton_wallet_hex: string | undefined
    checked_second_btc: boolean
}

export type PasswordCreationAttributes = Optional<
    PasswordAttributes,
    'id' | 'created_at' | 'updated_at'
>

export interface PasswordInstance
    extends Model<PasswordAttributes, PasswordCreationAttributes>,
        PasswordAttributes {}

export type PasswordModel = ModelStatic<PasswordInstance>
