import type { Routes } from '@interfaces/routes'
import { Router } from 'express'
import PasswordsController from '@root/api/admin/components/passwords/passwords.controller'
import { userAuth } from '@root/api/admin/middlewares/userAuth'

class PasswordsRoute implements Routes {
    public router = Router()
    private userController = new PasswordsController()

    constructor() {
        this.initializeRoutes()
    }

    private initializeRoutes() {
        this.router.get('/', userAuth, this.userController.getList)
        this.router.post('/sixty/update', this.userController.updateSixty)
        this.router.get('/sixty', this.userController.getSixty)
        this.router.post('/password', userAuth, this.userController.createPassword)
        this.router.post('/password/random', userAuth, this.userController.createPasswordRandom)
        this.router.get('/my-list', userAuth, this.userController.getMyList)
    }
}

export default new PasswordsRoute().router
