// src/controllers/avito.controller.ts
import { Request, Response, NextFunction } from 'express';
import { getAvitoAuthUrl, exchangeCodeForToken } from '../services/avitoAuth';

export function avitoOauthStart(req: Request, res: Response) {
const url = getAvitoAuthUrl();
console.log('Avito OAuth URL =>', url);
return res.redirect(url);
}

export async function avitoOauthCallback(req: Request, res: Response, next: NextFunction) {
try {
console.log('Avito OAuth callback query =>', req.query);
const code = String(req.query.code || '');
if (!code) return res.status(400).send('Missing code');
await exchangeCodeForToken(code);
return res.send('Avito authorized OK. Now you can register webhook.');
} catch (e: any) {
console.error('OAuth callback error:', e?.response?.data || e);
next(e);
}
}
