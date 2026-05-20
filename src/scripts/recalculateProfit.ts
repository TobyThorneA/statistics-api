// scripts/recalculateProfit.ts
import mongoose from "mongoose";
import { AllDataModel } from "../models/AllData";

const MONGO_URI = "mongodb://localhost:27017/flowerCRM";

(async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ Подключено к MongoDB");

    const allDocs = await AllDataModel.find({});
    console.log(`Найдено ${allDocs.length} документов`);

    let updatedCount = 0;

    for (const doc of allDocs) {
      const f = doc.finance;

      if (!f) continue; // пропускаем, если нет блока finance

      const salePrice = f.salePrice ?? 0;
      const deliveryIncome = f.deliveryIncome ?? 0;
      const bouquetCost = f.bouquetCost ?? 0;
      const deliveryExpense = f.deliveryExpense ?? 0;
      const extraExpenses = f.extraExpenses ?? 0;

      // пересчитываем прибыль
      const profit =
        salePrice + deliveryIncome - bouquetCost - deliveryExpense - extraExpenses;

      // если значение отличается — обновляем
      if (f.profit !== profit) {
        f.profit = profit;
        f.profitAfterAds = profit; // можешь заменить логикой с рекламой

        // ROI (прибыль / себестоимость × 100)
        f.businessROI =
          bouquetCost > 0 ? Number(((profit / bouquetCost) * 100).toFixed(2)) : 0;

        await doc.save();
        updatedCount++;
      }
    }

    console.log(`✅ Обновлено ${updatedCount} документов`);
    await mongoose.disconnect();
    console.log("🔌 Соединение закрыто");
  } catch (err) {
    console.error("❌ Ошибка пересчёта:", err);
    process.exit(1);
  }
})();


// import mongoose from "mongoose";
// import { AllDataModel } from "../models/AllData";

// const MONGO_URI = "mongodb://localhost:27017/flowerCRM";

// async function recalc() {
//   await mongoose.connect(MONGO_URI);

//   const records = await AllDataModel.find();
//   console.log(`Пересчитываем ${records.length} документов...`);

//   for (const record of records) {
//     const f = record.finance;
//     if (!f) continue;  

//     f.profit =
//       (f.salePrice ?? 0) +
//       (f.deliveryIncome ?? 0) -
//       ((f.bouquetCost ?? 0) + (f.deliveryExpense ?? 0) + (f.extraExpenses ?? 0));

//     await record.save();
//   }

//   console.log("✅ Пересчёт завершён");
//   await mongoose.disconnect();
// }

// recalc();
