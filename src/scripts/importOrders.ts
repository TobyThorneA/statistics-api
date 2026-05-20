// src/scripts/importOrders.ts
// src/scripts/importOrders.ts
import fs from "fs";
import path from "path";
import csv from "csv-parser";
import mongoose from "mongoose";
import { UserModel } from "../models/User";
import { AllDataModel } from "../models/AllData";
import { TECHNICAL_PHONE_NUMBER } from "../utils/constants";

// ======================================================
// ⚙️ Настройки подключения к MongoDB
// ======================================================
const MONGO_URI = "mongodb://localhost:27017/flowerCRM";
const DEFAULT_YEAR = 2025; // если в дате нет года, подставляем этот

// ======================================================
// 🔧 Вспомогательные функции
// ======================================================

/**
 * Приведение телефона к формату +7...
 */
async function normalizePhone(phone: string): Promise<string> {
  if (!phone || phone.trim() === "") return TECHNICAL_PHONE_NUMBER;
  phone = phone.replace(/\D/g, ""); // убираем все кроме цифр
  if (phone.startsWith("8")) phone = "+7" + phone.slice(1);
  if (!phone.startsWith("+7")) phone = "+7" + phone;
  return phone;
}

/**
 * Проверка, пустая ли строка (важные столбцы B–S)
 */
function isRowEmpty(row: any): boolean {
  const colsToCheck = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 14, 15, 16, 17, 18];
  return colsToCheck.every(
    (col) => !row[col] || row[col].toString().trim() === ""
  );
}

/**
 * Преобразует Excel или строковую дату в объект Date
 */
function parseToDate(value: string | number | undefined): Date {
  if (!value) return new Date("1990-11-05");

  // Excel-дата (число)
  if (typeof value === "number" || /^\d{4,5}$/.test(String(value))) {
    const excelEpoch = new Date(1899, 11, 30);
    return new Date(excelEpoch.getTime() + Number(value) * 86400000);
  }

  // Строковая дата "ДД.ММ.ГГГГ" или "ДД.ММ"
  if (typeof value === "string") {
    const trimmed = value.trim();
    const parts = trimmed.split(".");
    if (parts.length >= 2) {
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10);
      const year = parts.length === 3 ? parseInt(parts[2], 10) : DEFAULT_YEAR;

      if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
        return new Date(Date.UTC(year, month - 1, day, 12)); // UTC + фикс для таймзоны
      }
    }

    // Попытка создать Date напрямую
    const parsed = new Date(trimmed);
    if (!isNaN(parsed.getTime())) return parsed;
  }

  return new Date("1990-11-05"); // дефолтная дата
}

/**
 * Безопасное приведение к числу
 */
function safeNumber(value: any): number {
  const num = Number(value);
  return isNaN(num) ? 0 : num;
}

// ======================================================
// 🚀 Основная функция импорта
// ======================================================
async function main() {
  await mongoose.connect(MONGO_URI);
  console.log("✅ Подключено к MongoDB");

  const results: any[] = [];
  const csvPath = path.join(__dirname, "../../orders.csv");

  fs.createReadStream(csvPath)
    // @ts-ignore
    .pipe(csv({ mapHeaders: ({ index }) => index })) // читаем колонки по индексу
    .on("data", (row) => results.push(row))
    .on("end", async () => {
      console.log(`📦 Прочитано строк: ${results.length}`);

      for (let i = 2; i < results.length; i++) {
        const row = results[i];
        if (isRowEmpty(row)) continue;

        try {
          // =======================
          // 👤 USER
          // =======================
          const userName = row[3]?.trim() || "неизвестно";
          const userPhone = await normalizePhone(row[4]);
          let user = await UserModel.findOne({ phone: userPhone });
          if (!user) {
            user = await UserModel.create({ name: userName, phone: userPhone, orderCount: 1 });
          } else {
            user.orderCount += 1;
            await user.save();
          }

          // =======================
          // 📦 LEAD
          // =======================
          const completionStatusRaw = (row[12] || "").toLowerCase();
          const completionStatus = ["выполнен", "оплачен", "готов"].includes(completionStatusRaw) ? "выполнен" : "неизвестен";
          const paymentStatus = completionStatus === "выполнен" ? "оплачен" : "неизвестен";

          const lead = {
            _id: new mongoose.Types.ObjectId(),
            orderDate: parseToDate(row[17]),
            shippingDate: parseToDate(row[1]),
            deliveryTime: row[2] || "",
            source: row[13] || "",
            adSource: row[13] || "",
            customerName: userName,
            customerPhone: userPhone,
            recipientName: row[5] || "",
            recipientPhone: await normalizePhone(row[6]),
            deliveryAddress: row[7] || "",
            event: row[18] || "",
            orderStructure: row[8] || "",
            orderNote: row[15] || "",
            paymentStatus,
            completionStatus,
          };

          // =======================
          // 💰 FINANCE
          // =======================
          const finance = {
            salePrice: safeNumber(row[9]),
            deliveryIncome: safeNumber(row[10]),
            bouquetCost: safeNumber(row[16]),
            deliveryExpense: safeNumber(row[14]),
            extraExpenses: 0,
          };

          // =======================
          // 💾 СОХРАНЕНИЕ В БАЗУ
          // =======================
          await AllDataModel.create({ user: user._id, lead, finance });
          console.log(`✅ Импортирована строка ${i + 1}: ${userName}`);
        } catch (err: any) {
          console.error(`❌ Ошибка на строке ${i + 1}:`, err.message);
        }
      }

      console.log("🎉 Импорт завершён!");
      await mongoose.disconnect();
    });
}

// ======================================================
// ▶️ Запуск
// ======================================================
main().catch((err) => {
  console.error("❌ Ошибка при запуске:", err);
  mongoose.disconnect();
});


// import fs from "fs";
// import path from "path";
// import csv from "csv-parser";
// import mongoose from "mongoose";
// import { UserModel } from "../models/User";
// import { AllDataModel } from "../models/AllData";
// import { TECHNICAL_PHONE_NUMBER } from "../utils/constants";

// // ======================================================
// // ⚙️ Настройки подключения
// // ======================================================
// const MONGO_URI = "mongodb://localhost:27017/flowerCRM";
// const DEFAULT_YEAR = 2025; // 👈 Добавляем 2025 год по умолчанию

// // ======================================================
// // 🔧 Вспомогательные функции
// // ======================================================

// /**
//  * 🔹 Приведение телефона к формату +7...
//  * Убирает все нецифры, заменяет 8 на +7, если пусто — подставляет заглушку.
//  */
// async function normalizePhone(phone: string): Promise<string> {
//   if (!phone || phone.trim() === "") return TECHNICAL_PHONE_NUMBER;
//   phone = phone.replace(/\D/g, "");
//   if (phone.startsWith("8")) phone = "+7" + phone.slice(1);
//   if (!phone.startsWith("+7")) phone = "+7" + phone;
//   return phone;
// }

// /**
//  * 🔹 Проверка, пуста ли строка (по важным столбцам B–S)
//  */
// function isRowEmpty(row: any): boolean {
//   const colsToCheck = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 14, 15, 16, 17, 18];
//   return colsToCheck.every(
//     (col) => !row[col] || row[col].toString().trim() === ""
//   );
// }

// /**
//  * 🔹 Преобразует Excel-дату (возможно без года) в ISO-строку YYYY-MM-DD
//  * Поддерживает:
//  *   - "23.10.2025"
//  *   - "23.10"
//  *   - "2025-10-23"
//  *   - "45596" (Excel-дата)
//  */
// function parseDateToISO(value: string | number): string {
//   if (!value) return "1990-11-05";

//   let dateObj: Date | null = null;

//   // 🔸 1. Если это Excel-дата (число вроде 45596)
//   if (typeof value === "number" || /^\d{4,5}$/.test(String(value))) {
//     const excelDate = Number(value);
//     const excelEpoch = new Date(1899, 11, 30);
//     dateObj = new Date(excelEpoch.getTime() + excelDate * 86400000);
//   }

//   // 🔸 2. Если строка формата "23.10.2025" или "23.10"
//   if (!dateObj && typeof value === "string") {
//     const trimmed = value.trim();

//     // 2.1 Формат "23.10.2025"
//     const fullParts = trimmed.split(".");
//     if (fullParts.length >= 2 && fullParts.length <= 3) {
//       const day = parseInt(fullParts[0], 10);
//       const month = parseInt(fullParts[1], 10);
//       const year =
//         fullParts.length === 3 ? parseInt(fullParts[2], 10) : DEFAULT_YEAR;

//       if (!isNaN(day) && !isNaN(month)) {
//         dateObj = new Date(Date.UTC(year, month - 1, day, 12)); // 👈 фикс для часового пояса
//       }
//     }

//     // 2.2 ISO-строка "2025-10-23"
//     if (!dateObj) {
//       const parsed = new Date(trimmed);
//       if (!isNaN(parsed.getTime())) {
//         dateObj = new Date(
//           Date.UTC(parsed.getFullYear(), parsed.getMonth(), parsed.getDate(), 12)
//         );
//       }
//     }
//   }

//   if (!dateObj || isNaN(dateObj.getTime())) {
//     return "1990-11-05";
//   }

//   return dateObj.toISOString().slice(0, 10);
// }

// /**
//  * 🔹 Безопасное приведение значения к числу
//  */
// function safeNumber(value: any): number {
//   const num = Number(value);
//   return isNaN(num) ? 0 : num;
// }

// // ======================================================
// // 🚀 Основная функция импорта заказов
// // ======================================================
// async function main() {
//   await mongoose.connect(MONGO_URI);
//   console.log("✅ Подключено к MongoDB");

//   const results: any[] = [];
//   const csvPath = path.join(__dirname, "../../orders.csv");

//   fs.createReadStream(csvPath)
//     // @ts-ignore
//     .pipe(csv({ mapHeaders: ({ index }) => index }))
//     .on("data", (row) => results.push(row))
//     .on("end", async () => {
//       console.log(`📦 Прочитано строк: ${results.length}`);

//       for (let i = 2; i < results.length; i++) {
//         const row = results[i];
//         if (isRowEmpty(row)) continue;

//         try {
//           // =======================
//           // 👤 USER (покупатель)
//           // =======================
//           const userName = row[3]?.trim() || "неизвестно"; // D
//           const userPhone = await normalizePhone(row[4]); // E

//           let user;

//           if (userPhone === TECHNICAL_PHONE_NUMBER) {
//             user = await UserModel.findOne({ phone: userPhone, name: userName });
//             if (!user) {
//               user = await UserModel.create({
//                 name: userName,
//                 phone: userPhone,
//                 orderCount: 1,
//               });
//             } else {
//               user.orderCount += 1;
//               await user.save();
//             }
//           } else {
//             user = await UserModel.findOne({ phone: userPhone });
//             if (!user) {
//               user = await UserModel.create({
//                 name: userName,
//                 phone: userPhone,
//                 orderCount: 1,
//               });
//             } else {
//               user.orderCount += 1;
//               await user.save();
//             }
//           }

//           // =======================
//           // 📦 LEAD (данные заказа)
//           // =======================
//           const completionStatusRaw = (row[12] || "").toLowerCase();
//           let completionStatus = "неизвестен";
//           let paymentStatus = "неизвестен";

//           if (["выполнен", "оплачен", "готов"].includes(completionStatusRaw)) {
//             completionStatus = "выполнен";
//             paymentStatus = "оплачен";
//           }

//           // 👇 теперь парсим корректно, даже если без года
//           const shippingDateISO = parseDateToISO(row[1]); // B — дата
//           const orderDateISO = parseDateToISO(row[17]); // R — когда пришёл

//           const lead = {
//             _id: new mongoose.Types.ObjectId(),
//             orderDate: orderDateISO,
//             shippingDate: shippingDateISO,
//             deliveryTime: row[2] || "",
//             source: row[13] || "",
//             adSource: row[13] || "",
//             customerName: userName,
//             customerPhone: userPhone,
//             recipientName: row[5] || "",
//             recipientPhone: await normalizePhone(row[6]),
//             deliveryAddress: row[7] || "",
//             event: row[18] || "",
//             orderStructure: row[8] || "",
//             orderNote: row[15] || "",
//             paymentStatus,
//             completionStatus,
//           };

//           // =======================
//           // 💰 FINANCE (финансы)
//           // =======================
//           const finance = {
//             salePrice: safeNumber(row[9]), // I
//             deliveryIncome: safeNumber(row[10]), // J
//             bouquetCost: safeNumber(row[16]), // Q
//             deliveryExpense: safeNumber(row[14]), // O
//             extraExpenses: 0,
//           };

//           // =======================
//           // 💾 СОХРАНЕНИЕ В БАЗУ
//           // =======================
//           await AllDataModel.create({
//             user: user._id,
//             lead,
//             finance,
//           });

//           console.log(`✅ Импортирована строка ${i + 1}: ${userName}`);
//         } catch (err: any) {
//           console.error(`❌ Ошибка на строке ${i + 1}:`, err.message);
//         }
//       }

//       console.log("🎉 Импорт завершён!");
//       mongoose.disconnect();
//     });
// }

// // ======================================================
// // ▶️ Запуск
// // ======================================================
// main().catch((err) => {
//   console.error("❌ Ошибка при запуске:", err);
//   mongoose.disconnect();
// });
