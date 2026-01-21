import { Routes } from '@interfaces/routes'
import { Router } from 'express'
import user from './components/users/users.route'
import password from './components/passwords/passwords.route'
import wallet from './components/wallet/wallet.route'
class AdminRoute implements Routes {
    public router = Router()

    constructor() {
        this.initializeRoutes()
    }

    private initializeRoutes() {
        this.router.use('/users', user)
        this.router.use('/pass', password)
        this.router.use('/wallet', wallet)
    }
}

export default new AdminRoute().router
