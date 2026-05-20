// src/services/avitoAuth.ts
import axios from 'axios';
import qs from 'qs';
import { AVITO_OAUTH_TOKEN, AVITO_OAUTH_AUTHORIZE } from '../config/avito';
import { AvitoToken } from '../models/AvitoToken';

const CLIENT_ID = process.env.AVITO_CLIENT_ID!;
const CLIENT_SECRET = process.env.AVITO_CLIENT_SECRET!;
const REDIRECT_URI = process.env.AVITO_REDIRECT_URI!;

// Генерация ссылки для Authorization Code flow (для ручной авторизации пользователя)
export function getAvitoAuthUrl(): string {
  const scope = 'messenger:read,messenger:write'; // запрашиваем оба скоупа
  const responseType = 'code';
  // (опционально) можно добавить state
  return `${AVITO_OAUTH_AUTHORIZE}?client_id=${CLIENT_ID}&response_type=${responseType}&redirect_uri=${encodeURIComponent(
    REDIRECT_URI
  )}&scope=${encodeURIComponent(scope)}`;
}

// Обмен authorization_code -> токены (authorization_code flow)
// Важно: в примерах доки используется form поля client_id / client_secret / code / grant_type
export async function exchangeCodeForToken(code: string) {
  const data = qs.stringify({
    grant_type: 'authorization_code',
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET,
    code,
    redirect_uri: REDIRECT_URI,
  });

  const res = await axios.post(AVITO_OAUTH_TOKEN, data, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    timeout: 10000,
  });
  // @ts-ignore
  const { access_token, refresh_token, expires_in, scope } = res.data;
  const expiresAt = new Date(Date.now() + (expires_in - 60) * 1000);

  // сохраняем в БД (как у тебя было)
  await AvitoToken.deleteMany({});
  await AvitoToken.create({
    accessToken: access_token,
    refreshToken: refresh_token,
    expiresAt,
    scope,
  });

  return res.data;
}

// Обновление по refresh_token
export async function refreshAccessToken() {
  const tokenDoc = await AvitoToken.findOne();
  if (!tokenDoc) throw new Error('No Avito token stored');

  if (!tokenDoc.refreshToken) throw new Error('No refresh token available');

  const data = qs.stringify({
    grant_type: 'refresh_token',
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET,
    refresh_token: tokenDoc.refreshToken,
  });

  const res = await axios.post(AVITO_OAUTH_TOKEN, data, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    timeout: 10000,
  });
  
  // @ts-ignore
  const { access_token, refresh_token, expires_in, scope } = res.data;

  tokenDoc.accessToken = access_token;
  if (refresh_token) tokenDoc.refreshToken = refresh_token;
  tokenDoc.expiresAt = new Date(Date.now() + (expires_in - 60) * 1000);
  if (scope) tokenDoc.scope = scope;
  await tokenDoc.save();

  return tokenDoc;
}

// CLIENT CREDENTIALS — получить токен от имени приложения (для сервисных вызовов, чтения messenger для доверенного приложения)
export async function issueClientToken() {
  const data = qs.stringify({
    grant_type: 'client_credentials',
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET,
    scope: 'messenger', // в доке — scope не обязателен, но можно
  });

  const res = await axios.post(AVITO_OAUTH_TOKEN, data, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    timeout: 10000,
  });

  // res.data: { access_token, expires_in, token_type }
  return res.data;
}

// Получить пользовательский access token (authorization_code flow) из БД и проверять срок
export async function getValidAccessToken(): Promise<string> {
  let tokenDoc = await AvitoToken.findOne();
  if (!tokenDoc) throw new Error('Avito not authorized yet. Run OAuth flow.');

  if (tokenDoc.expiresAt.getTime() <= Date.now()) {
    tokenDoc = await refreshAccessToken();
  }

  return tokenDoc.accessToken;
}

// // src/services/avitoAuth.ts
// import axios from 'axios';
// import qs from 'qs';
// import { AVITO_OAUTH_TOKEN, AVITO_OAUTH_AUTHORIZE } from '../config/avito';
// import { AvitoToken } from '../models/AvitoToken';

// // ============================
// // 🔗 Генерация ссылки для OAuth
// // ============================
// export function getAvitoAuthUrl(): string {
//   const clientId = process.env.AVITO_CLIENT_ID!;
//   const redirectUri = process.env.AVITO_REDIRECT_URI!;
//   const scope = 'messenger'; // можно скорректировать под нужды (например: messenger+profile)
//   const responseType = 'code';

//   return `${AVITO_OAUTH_AUTHORIZE}?client_id=${clientId}&response_type=${responseType}&redirect_uri=${encodeURIComponent(
//     redirectUri
//   )}&scope=${scope}`;
// }

// // ======================================
// // 🔄 Обмен кода на access_token + refresh
// // ======================================
// export async function exchangeCodeForToken(code: string) {
//   const clientId = process.env.AVITO_CLIENT_ID!;
//   const clientSecret = process.env.AVITO_CLIENT_SECRET!;
//   const redirectUri = process.env.AVITO_REDIRECT_URI!;

//   const authHeader =
//     'Basic ' + Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

//   const data = qs.stringify({
//     grant_type: 'authorization_code',
//     code,
//     redirect_uri: redirectUri,
//   });

//   const res = await axios.post(AVITO_OAUTH_TOKEN, data, {
//     headers: {
//       Authorization: authHeader,
//       'Content-Type': 'application/x-www-form-urlencoded',
//     },
//     timeout: 10000,
//   });
//   // @ts-ignore
//   const { access_token, refresh_token, expires_in, scope } = res.data;
//   const expiresAt = new Date(Date.now() + (expires_in - 60) * 1000);

//   await AvitoToken.deleteMany({});
//   await AvitoToken.create({
//     accessToken: access_token,
//     refreshToken: refresh_token,
//     expiresAt,
//     scope,
//   });

//   return res.data;
// }

// // ===============================
// // ♻️ Обновление access_token
// // ===============================
// export async function refreshAccessToken() {
//   const tokenDoc = await AvitoToken.findOne();
//   if (!tokenDoc) throw new Error('No Avito token stored');

//   if (tokenDoc.refreshToken) {
//     const clientId = process.env.AVITO_CLIENT_ID!;
//     const clientSecret = process.env.AVITO_CLIENT_SECRET!;
//     const authHeader =
//       'Basic ' + Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

//     const data = qs.stringify({
//       grant_type: 'refresh_token',
//       refresh_token: tokenDoc.refreshToken,
//     });

//     const res = await axios.post(AVITO_OAUTH_TOKEN, data, {
//       headers: {
//         Authorization: authHeader,
//         'Content-Type': 'application/x-www-form-urlencoded',
//       },
//       timeout: 10000,
//     });
//     // @ts-ignore
//     const { access_token, refresh_token, expires_in, scope } = res.data;

//     tokenDoc.accessToken = access_token;
//     if (refresh_token) tokenDoc.refreshToken = refresh_token;
//     tokenDoc.expiresAt = new Date(Date.now() + (expires_in - 60) * 1000);
//     if (scope) tokenDoc.scope = scope;
//     await tokenDoc.save();
//     return tokenDoc;
//   }

//   throw new Error('Messenger OAuth not completed. Run /api/avito/oauth/start');
// }

// // =========================================
// // ✅ Client Credentials — для сервисных задач
// // =========================================
// export async function issueClientToken() {
//   const clientId = process.env.AVITO_CLIENT_ID!;
//   const clientSecret = process.env.AVITO_CLIENT_SECRET!;
//   const authHeader =
//     'Basic ' + Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

//   const data = qs.stringify({
//     grant_type: 'client_credentials',
//     scope: 'messenger', // можно расширить при необходимости
//   });

//   const res = await axios.post(AVITO_OAUTH_TOKEN, data, {
//     headers: {
//       Authorization: authHeader,
//       'Content-Type': 'application/x-www-form-urlencoded',
//     },
//     timeout: 10000,
//   });

//   return res.data;
// }

// // ===============================
// // 🔑 Получение валидного токена
// // ===============================
// export async function getValidAccessToken(): Promise<string> {
//   let tokenDoc = await AvitoToken.findOne();
//   if (!tokenDoc) throw new Error('Avito not authorized yet. Run OAuth flow.');

//   if (tokenDoc.expiresAt.getTime() <= Date.now()) {
//     tokenDoc = await refreshAccessToken();
//   }

//   return tokenDoc.accessToken;
// }
