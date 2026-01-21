import { PasswordModel } from '@interfaces/models/password.interface'
import { UsersModel } from '@interfaces/models/users.interface'
import { UserLogModel } from '@interfaces/models/user-log.interface'

import type {
    Sequelize,
    QueryOptions,
    QueryOptionsWithType,
    QueryTypes,
} from 'sequelize'

export interface Models {
    Password: PasswordModel
    Users: UsersModel
    UserLog: UserLogModel
}

export interface Db {
    sequelize: Sequelize
    models: Models
}

export type Sql = string | { query: string; values: Array<unknown> }

export type SqlOptions =
    | QueryOptions
    | QueryOptionsWithType<QueryTypes.RAW>
    | undefined

export type DBResponse<T> = Promise<T | null>
