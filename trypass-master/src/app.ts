import express from 'express'
import cors from 'cors'
import config from '@config/index'
import fileUpload from 'express-fileupload'
import adminRoutes from './api/admin/routes'
import { redisClient } from './redis/redisClient'
import { printLine } from '@helpers/print' // Импортируем Redis клиент
import './websocketServer';
import { initializeRedisData } from '@services/redis-check'

const app = express()

// Middleware для CORS
app.use(cors({ origin: '*', credentials: true }))
app.options('*', cors()) // Обработка preflight-запросов для всех маршрутов

// Middleware для парсинга JSON
app.use(
    express.json({ limit: config.limitRequestBody }) as express.RequestHandler
);

// Middleware для загрузки файлов
app.use(
    fileUpload({
        limits: { fileSize: config.limitRequestBody },
    })
);

// Обработчик ошибок JSON
app.use((err: any, req: any, res: any, next: any) => {
    if (err instanceof SyntaxError && 'body' in err) {
        return res.status(400).json({ error: 'Invalid JSON format' });
    }
    next();
});

// Роуты
app.use('/api/slave', adminRoutes)

// Health check
app.get('/health_check', (req, res) => {
    res.send('Health True')
})

// Запуск инициализации Redis
initializeRedisData();

// Закрытие соединения с Redis при завершении работы приложения
process.on('SIGINT', async () => {
    await redisClient.quit()
    printLine('Redis client disconnected')
    process.exit(0)
});

export default app
