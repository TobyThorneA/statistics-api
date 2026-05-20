import axios from 'axios';

type ParseMode = 'HTML' | 'MarkdownV2';
interface TgOptions {
chatId?: string;
parseMode?: ParseMode;
disablePreview?: boolean;
disableNotification?: boolean;
replyToMessageId?: number;
messageThreadId?: number;
replyMarkup?: any;
}

export async function sendTelegramMessage(
text: string,
{
chatId,
parseMode = 'HTML',
disablePreview = true,
disableNotification = false,
replyToMessageId,
messageThreadId,
replyMarkup,
}: TgOptions = {}
) {
const token = process.env.TELEGRAM_BOT_TOKEN;
const finalChatId = chatId ?? process.env.TELEGRAM_CHAT_ID;

if (!token || !finalChatId) {
throw new Error('Telegram env not configured: TELEGRAM_BOT_TOKEN or chatId missing');
}

const url = `https://api.telegram.org/bot${token}/sendMessage`;
const chunks = splitByLength(text, 4096);

for (const chunk of chunks) {
try {
await axios.post(
url,
{
chat_id: finalChatId,
text: chunk,
parse_mode: parseMode,
disable_web_page_preview: disablePreview,
disable_notification: disableNotification,
reply_to_message_id: replyToMessageId,
message_thread_id: messageThreadId,
reply_markup: replyMarkup,
},
{ timeout: 10000 }
);
} catch (err: any) {
  // @ts-ignore
if (axios.isAxiosError(err)) {
console.error('Telegram API error:', err.response?.data || err.message);
}
throw err;
}
}
}

function splitByLength(s: string, n: number) {
const res: string[] = [];
for (let i = 0; i < s.length; i += n) res.push(s.slice(i, i + n));
return res;
}