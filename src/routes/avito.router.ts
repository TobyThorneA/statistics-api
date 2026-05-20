// src/routers/avito.router.ts
import { Router } from 'express';
import {
avitoIssueToken,
createWebhook,
getWebhookById,
avitoWebhookHandler,
} from '../controllers/avito.webhook.controller';
import { avitoOauthStart, avitoOauthCallback } from '../controllers/avito.controller';

const router = Router();

// OAuth (user-токен)
router.get('/avito/oauth/start', avitoOauthStart);
router.get('/avito/oauth/callback', avitoOauthCallback);

// Сервисные маршруты
router.post('/avito/token/issue', avitoIssueToken); // можно оставить как резерв
router.post('/avito/webhooks/register', createWebhook);
router.get('/avito/webhooks/:id', getWebhookById);
router.post('/avito/webhook', avitoWebhookHandler);
router.get('/avito/webhook', (req, res) => res.status(200).send('ok'));

export default router;
