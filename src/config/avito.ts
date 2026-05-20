// src/config/avito.ts
// export const AVITO_BASE_URL = 'https://api.avito.ru';

// // Проверьте в доке точные пути. Для Messenger обычно так:
// export const AVITO_MESSENGER_BASE = `${AVITO_BASE_URL}/messenger/v1`;

// export const AVITO_OAUTH_AUTHORIZE = 'https://www.avito.ru/oauth'; // GET
// export const AVITO_OAUTH_TOKEN = `${AVITO_BASE_URL}/token`;// POST

// // Если дока у вас указывает /api/messenger/webhooks — смените на это:
// // export const AVITO_WEBHOOKS_URL = `${AVITO_BASE_URL}/api/messenger/webhooks`;
// export const AVITO_WEBHOOKS_URL = `${AVITO_BASE_URL}/messenger/v1/webhooks`; 
export const AVITO_BASE_URL = 'https://api.avito.ru';

// Messenger base
export const AVITO_MESSENGER_BASE = `${AVITO_BASE_URL}/messenger/v1`;

// OAuth endpoints per docs
export const AVITO_OAUTH_AUTHORIZE = 'https://avito.ru/oauth'; // GET
export const AVITO_OAUTH_TOKEN = `${AVITO_BASE_URL}/token`;   // POST

// webhook base — мы будем формировать конкретный путь по user_id
// export const AVITO_WEBHOOKS_URL = `${AVITO_BASE_URL}/messenger/v1/webhooks`;
