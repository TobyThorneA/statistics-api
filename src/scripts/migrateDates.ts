// src/scripts/migrateDates.ts
import mongoose from "mongoose";
import { AllDataModel } from "../models/AllData";

const MONGO_URI = "mongodb://localhost:27017/flowerCRM";

(async () => {
  try {
    console.log("⏳ Подключаюсь к MongoDB...");
    await mongoose.connect(MONGO_URI);

    const docs = await AllDataModel.find({});
    console.log(`📦 Найдено документов: ${docs.length}`);

    let updated = 0;

    for (const doc of docs) {
      let modified = false;
      const lead = doc.lead;

      if (lead) {
        // Приводим orderDate
        if (lead.orderDate && typeof lead.orderDate === "string") {
          const parsed = new Date(lead.orderDate);
          if (!isNaN(parsed.getTime())) {
            // @ts-ignore
            doc.lead.orderDate = parsed;
            modified = true;
          }
        }

        // Приводим shippingDate
        if (lead.shippingDate && typeof lead.shippingDate === "string") {
          const parsed = new Date(lead.shippingDate);
          if (!isNaN(parsed.getTime())) {
            // @ts-ignore
            doc.lead.shippingDate = parsed;
            modified = true;
          }
        }
      }

      if (modified) {
        await doc.save();
        updated++;
      }
    }

    console.log(`✅ Готово! Обновлено документов: ${updated}`);
  } catch (err) {
    console.error("❌ Ошибка при миграции:", err);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Соединение с MongoDB закрыто");
  }
})();

