// src/redis/redisClient.ts
import Redis from 'ioredis';
import { printLine } from '@helpers/print'

// Создаем клиент Redis
const redisClient = new Redis({
	host: process.env.REDIS_HOST || '127.0.0.1', // Адрес Redis сервера
	port: parseInt(process.env.REDIS_PORT || '6379', 10), // Порт Redis
	password: process.env.REDIS_PASSWORD || undefined, // Пароль, если есть
	maxRetriesPerRequest: null, // Отключаем автоматические повторные попытки запросов
	enableReadyCheck: true, // Включаем проверку готовности клиента
});

// Обработка событий Redis
redisClient.on('connect', () => {
	printLine('Connected to Redis')
});

redisClient.on('error', (err) => {
	printLine(`Redis Client Error: ${err}`)
});

export { redisClient };