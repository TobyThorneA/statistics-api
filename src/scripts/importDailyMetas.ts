// src/scripts/importDailyMetas.ts
import fs from "fs";
import path from "path";
import csv from "csv-parser";
import mongoose from "mongoose";
import { DailyMetaModel } from "../models/DailyMeta";

const MONGO_URI = "mongodb://localhost:27017/flowerCRM";

function parseDateToISO(value: string): string {
  if (!value) return new Date("1990-11-05").toISOString().slice(0, 10);
  const parts = value.trim().split(".");
  if (parts.length === 3) {
    const [day, month, year] = parts.map(Number);
    if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
      return new Date(year, month - 1, day).toISOString().slice(0, 10);
    }
  }
  const parsed = new Date(value);
  return isNaN(parsed.getTime())
    ? new Date("1990-11-05").toISOString().slice(0, 10)
    : parsed.toISOString().slice(0, 10);
}

function parseRub(value: string | undefined): number {
  if (!value) return 0;
  const cleaned = value
    .replace(/\u00A0/g, "")
    .replace(/[^\d,.-]/g, "")
    .replace(",", ".");
  const num = Number(cleaned);
  return isNaN(num) ? 0 : num;
}

async function main() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ Подключено к MongoDB");

    const csvPath = path.join(__dirname, "../../dailyMetas.csv");
    const results: any[] = [];

    fs.createReadStream(csvPath)
      .pipe(csv({ separator: "\t" })) // вот табуляция
      .on("data", (row) => results.push(row))
      .on("end", async () => {
        console.log(`📦 Прочитано строк в CSV: ${results.length}`);

        for (let i = 1; i <= 27 && i < results.length; i++) {
          const row = results[i];
          const dateRaw = row["дата"]; // обращаемся по названию колонки
          if (!dateRaw) continue;

          const sales = parseRub(row["I"] || row["продажи"] || row["продажи "]); 
          const salesCount = Number(row["J"] || row["продажи кол-во"]) || 0;
          const avitoSpend = parseRub(row["K"] || row["реклама Авито"]);
          const yandexSpend = parseRub(row["L"] || row["реклама Яндекс"]);
          const purchaseCost = parseRub(row["O"] || row["цена закупки"]);

          try {
            const dateISO = parseDateToISO(dateRaw);
            await DailyMetaModel.updateOne(
              { date: dateISO },
              { $set: { date: dateISO, sales, salesCount, avitoSpend, yandexSpend, purchaseCost } },
              { upsert: true }
            );

            console.log(`✅ ${i + 1}: ${dateISO} | Продажи: ${sales} | Кол-во: ${salesCount} | Avito: ${avitoSpend} | Yandex: ${yandexSpend} | Закупка: ${purchaseCost}`);
          } catch (err: any) {
            console.error(`❌ Ошибка на строке ${i + 1}: ${err.message}`);
          }
        }

        console.log("🎉 Импорт всех данных завершён!");
        mongoose.disconnect();
      });
  } catch (err: any) {
    console.error("❌ Ошибка подключения к MongoDB:", err);
    mongoose.disconnect();
  }
}

main().catch((err) => {
  console.error("❌ Неожиданная ошибка:", err);
  mongoose.disconnect();
});
