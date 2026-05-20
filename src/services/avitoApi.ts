// // src/services/avitoApi.ts
import axios from 'axios';
import { AVITO_MESSENGER_BASE } from '../config/avito';
import { issueClientToken } from './avitoAuth';

const AVITO_USER_ID = process.env.AVITO_USER_ID; // numeric id, обязательно

if (!AVITO_USER_ID) {
  // Можно не падать при импорте, но методы будут проверять
  // throw new Error('AVITO_USER_ID not set in env');
}

export async function registerAvitoWebhook(url: string) {
  if (!AVITO_USER_ID) throw new Error('AVITO_USER_ID not set');
  // Получаем client_credentials токен
  const tokenData = await issueClientToken();
  // @ts-ignore
  const token = tokenData.access_token;
  const endpoint = `${AVITO_MESSENGER_BASE}/accounts/${AVITO_USER_ID}/webhooks`;

  // Тело зависит от доки — обычно { url: 'https://...' }
  const res = await axios.post(endpoint, { url }, {
    headers: { Authorization: `Bearer ${token}` },
    timeout: 10000,
  });

  return res.data;
}

export async function getAvitoWebhook(id: string) {
  if (!AVITO_USER_ID) throw new Error('AVITO_USER_ID not set');
  const tokenData = await issueClientToken();
  // @ts-ignore
  const token = tokenData.access_token;
  const endpoint = `${AVITO_MESSENGER_BASE}/accounts/${AVITO_USER_ID}/webhooks/${id}`;

  const res = await axios.get(endpoint, {
    headers: { Authorization: `Bearer ${token}` },
    timeout: 10000,
  });

  return res.data;
}



// import axios from 'axios';
// import { AVITO_WEBHOOKS_URL } from '../config/avito';
// import { getValidAccessToken } from './avitoAuth';

// export async function registerAvitoWebhook(url: string){
//   const token = await getValidAccessToken();
// try {
// const res = await axios.post(AVITO_WEBHOOKS_URL, { url }, { headers: { Authorization: `Bearer ${token}` }, timeout: 10000 });
// return res.data;
// } catch (err: any) {
// console.error('Avito register webhook error:', err.response?.status, err.response?.data);
// throw err;
// }
// }

// export async function getAvitoWebhook(id: string) {
// const token = await getValidAccessToken();
// const res = await axios.get(`${AVITO_WEBHOOKS_URL}/${id}`, {
// headers: { Authorization: `Bearer ${token}` },
// timeout: 10000,
// });
// return res.data;
// }
