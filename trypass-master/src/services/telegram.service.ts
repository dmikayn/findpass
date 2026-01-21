import axios from 'axios';
import { telegram } from '@root/constants/telegram';
import { printLine } from '@helpers/print'

const TELEGRAM_API_URL = `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`;

interface SendMessageParams {
	chat_id?: string;
	text: string;
	message_thread_id?: number;
}

export async function sendMessageToTelegram(params: SendMessageParams) {
	const finalParams: SendMessageParams = {
		chat_id: telegram.mgsId,
		message_thread_id: telegram.notificationThreadId,
		...params, // Переопределяет chat_id и message_thread_id, если они переданы
	};
	
	try {
		const response = await axios.post(TELEGRAM_API_URL, finalParams, {
			headers: {
				'Content-Type': 'application/json',
			},
		});
		
		return response.data;
	} catch (error: any) {
		printLine(`Failed to send message: ${error.response?.statusText || error.message}`)
	}
}
