// src/routes/avitoRoutes

import { Router, Request, Response } from "express";
import axios from "axios";

const avitoRouter = Router();

// Webhook от Авито (например, новые сообщения)
avitoRouter.post("/avito/webhook", async (req: Request, res: Response) => {
  try {
    console.log("Webhook от Авито:", req.body);

    // Отправляем в Telegram
    if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
      await axios.post(
        `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
        {
          chat_id: process.env.TELEGRAM_CHAT_ID,
          text: `Новое сообщение с Авито:\n${JSON.stringify(req.body, null, 2)}`
        }
      );
    }

    res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Ошибка в webhook:", err);
    res.status(500).json({ ok: false });
  }
});

export default avitoRouter;
