// src/controllers/avito.webhook.controller.ts
import { Request, Response, NextFunction } from 'express';
import { issueClientToken } from '../services/avitoAuth';
import { registerAvitoWebhook, getAvitoWebhook } from '../services/avitoApi';
import { sendTelegramMessage } from '../services/telegram';

export async function avitoIssueToken(req: Request, res: Response, next: NextFunction) {
try {
const data = await issueClientToken(); // client_credentials токен
res.json({ ok: true, data });
} catch (e) {
next(e);
}
}

export async function createWebhook(req: Request, res: Response, next: NextFunction) {
try {
const url = process.env.AVITO_WEBHOOK_URL!;
if (!url) return res.status(400).json({ message: 'AVITO_WEBHOOK_URL not set' });
const data = await registerAvitoWebhook(url);
res.json({ ok: true, data });
} catch (e) {
next(e);
}
}

export async function getWebhookById(req: Request, res: Response, next: NextFunction) {
try {
const { id } = req.params;
const data = await getAvitoWebhook(id);
res.json({ ok: true, data });
} catch (e) {
next(e);
}
}

// Обработчик входящих событий от Авито
export async function avitoWebhookHandler(req: Request, res: Response) {
try {
// Отвечаем сразу 200, чтобы Авито не ретраило
res.status(200).json({ ok: true });
const event = req.body;

// Пытаемся вытащить полезные поля (структура может отличаться — логируем сырой JSON)
const type =
  event?.event || event?.type || event?.payload?.type || 'event';
const text =
  event?.message?.text ||
  event?.payload?.message?.text ||
  event?.text;
const from =
  event?.message?.author_id ||
  event?.payload?.message?.author_id ||
  event?.author_id;
const chatId =
  event?.message?.chat_id ||
  event?.payload?.chat_id ||
  event?.chat_id;

// Формируем сообщение
let msg = '';
if (text) {
  msg = [
    'Avito: новое сообщение',
    `Тип: ${type}`,
    `От: ${from ?? '-'}`,
    `Чат: ${chatId ?? '-'}`,
    '',
    text
  ].join('\n');
  await sendTelegramMessage(msg, { parseMode: 'HTML' });
} else {
  const pretty = escapeHtml(JSON.stringify(event, null, 2));
  msg = `Avito событие (${type}):\n<pre>${pretty}</pre>`;
  await sendTelegramMessage(msg, { parseMode: 'HTML' });
}

// Дополнительно логируем для отладки
// console.log('Avito webhook event:', JSON.stringify(event));
} catch (e) {
// Не валим процесс, webhook уже получил 200
console.error('Avito webhook handler error:', e);
}
}

function escapeHtml(s = '') {
return s.replace(/&/g, '&').replace(/</g, '<').replace(/>/g, '>');
}
