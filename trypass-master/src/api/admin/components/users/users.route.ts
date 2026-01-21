import type { Routes } from '@interfaces/routes'
import { Router } from 'express'
import UsersController from '@root/api/admin/components/users/users.controller'
import { auth } from '@root/api/admin/middlewares/auth'
import { userAuth } from '@root/api/admin/middlewares/userAuth'

class UsersRoute implements Routes {
    public router = Router()
    private userController = new UsersController()

    constructor() {
        this.initializeRoutes()
    }

    private initializeRoutes() {
        this.router.get('/', auth, this.userController.getList)
        this.router.get('/refresh', this.userController.refresh)
        this.router.patch('/:userId', auth, this.userController.update)
        this.router.get('/:userId', auth, this.userController.get)
        this.router.get('/ton/:tonWallet', auth, this.userController.getByTonWallet)
        this.router.delete('/:userId', auth, this.userController.delete)
        this.router.post('/ton_login', this.userController.loginWithTon)
        this.router.post(
            '/registry_with_ton',
            this.userController.registrationWithTon
        )
        this.router.post('/payment', userAuth, this.userController.paymentTon)
    }
}

export default new UsersRoute().router
