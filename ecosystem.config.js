// ecosystem.config.js
// @ts-ignore
module.exports = {
  apps: [
    {
      name: 'statistics-api',
      script: './dist/index.js',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '200M',
      env: {
        PORT: '5001',
        MONGO_URI: 'mongodb://localhost:27017/flowerCRM',
        NODE_ENV: 'production',
        TELEGRAM_BOT_TOKEN: '7883440050:AAFjOUgdwQktiD0U3PDkDQa8iowtj9CJhpY',
        TELEGRAM_CHAT_ID: '7911798658',
        AVITO_CLIENT_ID: '0kAEBodcV4xVwRU7Ps6e',
        // AVITO_CLIENT_ID: '4WZES-opqRuX-R1OQ9e5',
        AVITO_CLIENT_SECRET: '3r_sPrGbB6Wbj9qIlzP-GNFMlkve4LN1MoVAkYsv',
        // AVITO_CLIENT_SECRET: 'vfi1AOq6EsZ0N05LD9uynnnvoizll0y-Nh-PRlak',
        AVITO_REDIRECT_URI: 'https://statistics-api.myata-flowers.ru/api/avito/oauth/callback',
        AVITO_WEBHOOK_URL: 'https://statistics-api.myata-flowers.ru/api/avito/webhook',

      }
    }
  ]
};
