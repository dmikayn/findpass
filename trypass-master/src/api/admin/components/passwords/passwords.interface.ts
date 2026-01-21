import {
    PasswordAttributes,
    PasswordCreationAttributes,
} from '@interfaces/models/password.interface'
import { Pagination } from '@interfaces/api'

export interface GetListRequest extends PaginationQuery {
    body: PayloadSixty
}

export interface PayloadSixty {
    items: [
        {
            id: number
            password: string,
            checked: boolean
        }
    ]
}

export interface CreateRequest {
    body: CreatePayload
}

export interface BulkCreateRequest {
    body: BulkCreatePayload
}

export interface FilterProps {
    checked?: boolean
    accepted?: boolean
    email?: string
    password?: string
}

export interface CreatePayload {
    multiply?: number
    password: string
}

export interface BulkCreatePayload {
    multiply: number
}

export interface ListResponseMyListOnly<T = any> {
    pagination: Pagination
    items: Array<T>
    total_all: number
}

export type ListResponse = ControllerListResponse<PasswordAttributes>
export type ItemResponse = ControllerItemResponse<{
    password: PasswordAttributes
}>
export type CreateItemResponse = ControllerItemResponse<{
    password: PasswordCreationAttributes
}>
