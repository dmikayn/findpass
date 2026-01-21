import type { Routes } from '@interfaces/routes'
import { Router } from 'express'
import UsersController from '@root/api/admin/components/users/users.controller'
import { userAuth } from '@root/api/admin/middlewares/userAuth'

class WalletRoute implements Routes {
    public router = Router()
    private userController = new UsersController()

    constructor() {
        this.initializeRoutes()
    }

    private initializeRoutes() {
        this.router.post('/', userAuth, this.userController.walletAdd)
    }
}

export default new WalletRoute().router
