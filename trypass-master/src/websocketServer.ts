import WebSocket from 'ws';
import jwt from 'jsonwebtoken';
import { redisClient } from './redis/redisClient';
import config from '@config/index';
import { printLine } from '@helpers/print';

// Создаем обычный WebSocket-сервер для разработки
const server = new WebSocket.Server({ port: config.wsport }, () => {
	printLine(`WebSocket server is running on ws://localhost:${config.wsport}`);
});

// Обработка подключений WebSocket
server.on('connection', async (ws, req) => {
	const token = req.url?.split('token=')[1];
	if (!token) {
		ws.close(4001, 'Unauthorized: Missing token');
		return;
	}
	
	try {
		// Проверяем JWT токен
		const user = jwt.verify(token, process.env.JWT_SECRET || 'secret') as { walletAddress: string };
		const walletAddress = user.walletAddress;
		
		// Отправляем текущие данные пользователя
		const totalPasswords = await redisClient.get(`user:${walletAddress}:total`) || '0';
		const uncheckedPasswords = await redisClient.get(`user:${walletAddress}:unchecked`) || '0';
		ws.send(JSON.stringify({
			type: 'init',
			total: parseInt(totalPasswords, 10),
			unchecked: parseInt(uncheckedPasswords, 10),
		}));
		
		// Подписываемся на обновления через Redis Pub/Sub
		const subscriber = redisClient.duplicate();
		await subscriber.subscribe(`user:${walletAddress}:updates`);
		
		subscriber.on('message', (channel, message) => {
			ws.send(message); // Пересылаем сообщение клиенту
		});
		
		// Обработка закрытия соединения
		ws.on('close', async () => {
			await subscriber.unsubscribe();
			await subscriber.quit();
		});
	} catch (error) {
		ws.close(4001, 'Unauthorized: Invalid token');
	}
});