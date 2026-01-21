import httpStatus from 'http-status'
import ApiError from '@helpers/api-error'

import DB from '@database/connect'

import type { DBResponse } from '@interfaces/db'

import type { UsersInstance } from '@interfaces/models/users.interface'

class UsersService {
    private models = DB.models

    public async getUserById(id: number): DBResponse<UsersInstance> {
        if (!id)
            throw new ApiError(
                'User does not exists',
                httpStatus.INTERNAL_SERVER_ERROR
            )

        return await this.models.Users.scope('list').findOne({ where: { id } })
    }
}

export default UsersService
