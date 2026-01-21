import {
    UsersAttributes,
    UsersCreationAttributes,
} from '@interfaces/models/users.interface'

export interface GetListRequest extends PaginationQuery {}

export interface UserRequest {
    params: {
        userId: string
    }
}

export interface CreatePayload {
    username: string
    email: string
    password: string
}

export interface CreateRequest {
    body: CreatePayload
}

export interface UpdateRequest {
    params: {
        userId: string
    }
    body: EditPayload
}

export interface DeleteRequest {
    params: {
        userId: string
    }
}

export interface FilterProps {
    email?: string
    isAdmin?: boolean
}

export type ListResponse = ControllerListResponse<UsersAttributes>
export type ItemResponse = ControllerItemResponse<{ user: UsersAttributes }>
export type CreateItemResponse = ControllerItemResponse<{
    user: UsersCreationAttributes
}>
export interface EditPayload extends Partial<UsersCreationAttributes> {}
export interface JwtUpdatedPayload {
    user_id: number
    is_premium: boolean
    allow_payments: boolean
    iat: number
    exp: number
}
