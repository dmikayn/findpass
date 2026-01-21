import type { BaseAttributes } from '@interfaces/models/base.interface'
import type { Model, ModelStatic, Optional } from 'sequelize'

export interface UserLogAttributes extends BaseAttributes {
    user_id: number
    log_message: string
    wallet: string
}

export interface UserLogCreationAttributes
    extends Optional<UserLogAttributes, 'id' | 'created_at' | 'updated_at'> {}

export interface UserLogInstance
    extends Model<UserLogAttributes, UserLogCreationAttributes>,
        UserLogAttributes {}

export interface UserLogModel extends ModelStatic<UserLogInstance> {}
