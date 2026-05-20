// // // src/controllers/reportController.ts
// src/controllers/reportController.ts
import { Request, Response } from "express";
import { AllDataModel } from "../models/AllData";
import { DailyMetaModel } from "../models/DailyMeta";

interface Finance {
  salePrice: number;
  deliveryIncome: number;
  bouquetCost: number;
  deliveryExpense: number;
  extraExpenses: number;
}

function normalizeSource(raw: any): string {
  const s = String(raw ?? "").trim().toLowerCase();
  if (["avito", "авито", "авито.ру"].includes(s)) return "авито";
  if (["yandex", "яндекс", "сайт", "yandex direct"].includes(s)) return "сайт";
  return s || "other";
}

function computeMetrics(leads: any[], adSpend: number) {
  let revenue = 0;
  let cogs = 0;
  let leadsExtraExpenses = 0;

  for (const l of leads) {
    const f: Finance = l.finance ?? {
      salePrice: 0,
      deliveryIncome: 0,
      bouquetCost: 0,
      deliveryExpense: 0,
      extraExpenses: 0,
    };

    revenue += (Number(f.salePrice) || 0) + (Number(f.deliveryIncome) || 0);
    cogs += (Number(f.bouquetCost) || 0) + (Number(f.deliveryExpense) || 0);
    leadsExtraExpenses += (Number(f.extraExpenses) || 0);
  }

  const totalCogs = cogs + leadsExtraExpenses;
  const grossProfit = revenue - totalCogs;
  const netProfit = grossProfit - adSpend;

  const businessROI = totalCogs ? (netProfit / totalCogs) * 100 : 0;
  const adROI = adSpend ? (netProfit / adSpend) * 100 : 0;
  const ROMI = adSpend ? (grossProfit / adSpend) * 100 : 0;
  const margin = revenue ? (netProfit / revenue) * 100 : 0;

  return {
    revenue,
    totalCogs,
    adSpend,
    grossProfit,
    netProfit,
    businessROI,
    adROI,
    ROMI,
    margin,
  };
}

export const getReport = async (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    if (!startDate || !endDate)
      return res.status(400).json({ message: "Укажите startDate и endDate" });

    const startStr = (startDate as string).slice(0, 10);
    const endStr = (endDate as string).slice(0, 10);

    const leads = await AllDataModel.find({
      "lead.shippingDate": { $gte: startStr, $lte: endStr },
      "lead.paymentStatus": /оплачен/i,
    }).lean();

    const metas = await DailyMetaModel.find({
      date: { $gte: startStr, $lte: endStr },
    }).lean();

    let avitoAdSpend = 0;
    let yandexAdSpend = 0;
    let otherAdSpend = 0;
    let otherSpendTotal = 0;

    for (const m of metas) {
      avitoAdSpend += Number(m.avitoSpend ?? 0);
      yandexAdSpend += Number(m.yandexSpend ?? 0);
      otherAdSpend += Number(m.otherSpend ?? 0);
      otherSpendTotal += Number(m.otherSpend ?? 0) + Number(m.purchaseCost ?? 0);
    }

    const avitoLeads = leads.filter(
      // @ts-ignore
      (l) => normalizeSource(l.lead.adSource) === "авито"
    );
    const yandexLeads = leads.filter(
      // @ts-ignore
      (l) => normalizeSource(l.lead.adSource) === "сайт"
    );
    const otherLeads = leads.filter(
      (l) =>
        // @ts-ignore
        !["авито", "сайт"].includes(normalizeSource(l.lead.adSource))
    );

    const avitoMetrics = computeMetrics(avitoLeads, avitoAdSpend);
    const yandexMetrics = computeMetrics(yandexLeads, yandexAdSpend);
    const otherMetrics = computeMetrics(otherLeads, otherAdSpend);

    // 📦 Общий бизнес (всё вместе, включая прочие расходы)
    const allLeads = [...avitoLeads, ...yandexLeads, ...otherLeads];
    const totalAdSpend = avitoAdSpend + yandexAdSpend + otherAdSpend;
    const totalMetrics = computeMetrics(allLeads, totalAdSpend + otherSpendTotal);

    return res.json({
      period: { startDate: startStr, endDate: endStr },
      metrics: {
        avito: avitoMetrics,
        yandex: yandexMetrics,
        other: otherMetrics,
        total: totalMetrics, // 👈 общий бизнес итог
      },
      otherSpendTotal,
    });
  } catch (err: any) {
    console.error("❌ Ошибка при формировании отчета:", err);
    res.status(500).json({ message: err.message });
  }
};


// // src/controllers/reportController.ts
// import { Request, Response } from "express";
// import { AllDataModel } from "../models/AllData";
// import { DailyMetaModel } from "../models/DailyMeta";

// /**
//  * Тип для финансовых данных по каждому заказу
//  */
// interface Finance {
//   salePrice: number;
//   deliveryIncome: number;
//   bouquetCost: number;
//   deliveryExpense: number;
//   extraExpenses: number;
// }

// /**
//  * Унификация источников рекламы
//  */
// function normalizeSource(raw: any): string {
//   const s = String(raw ?? "").trim().toLowerCase();

//   if (["avito", "авито", "авито.ру"].includes(s)) return "авито";
//   if (["yandex", "яндекс", "сайт", "yandex direct"].includes(s)) return "сайт";
//   return s || "other";
// }

// /**
//  * Подсчёт метрик для группы лидов
//  */
// function computeMetrics(leads: any[], adSpend: number) {
//   let revenue = 0;
//   let cogs = 0;
//   let leadsExtraExpenses = 0;

//   leads.forEach((l) => {
//     const f: Finance = l.finance ?? {
//       salePrice: 0,
//       deliveryIncome: 0,
//       bouquetCost: 0,
//       deliveryExpense: 0,
//       extraExpenses: 0,
//     };

//     revenue += (Number(f.salePrice) || 0) + (Number(f.deliveryIncome) || 0);
//     cogs += (Number(f.bouquetCost) || 0) + (Number(f.deliveryExpense) || 0);
//     leadsExtraExpenses += (Number(f.extraExpenses) || 0);
//   });

//   const totalCogs = cogs + leadsExtraExpenses;
//   const grossProfit = revenue - totalCogs;
//   const netProfit = grossProfit - adSpend;

//   const businessROI = totalCogs ? (netProfit / totalCogs) * 100 : 0;
//   const adROI = adSpend ? (netProfit / adSpend) * 100 : 0;
//   const ROMI = adSpend ? (grossProfit / adSpend) * 100 : 0;

//   return {
//     revenue,
//     cogs,
//     leadsExtraExpenses,
//     totalCogs,
//     adSpend,
//     grossProfit,
//     netProfit,
//     businessROI,
//     adROI,
//     ROMI,
//   };
// }

// /**
//  * GET /api/reports?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
//  */
// export const getReport = async (req: Request, res: Response) => {
//   try {
//     const { startDate, endDate } = req.query;
//     if (!startDate || !endDate) {
//       return res.status(400).json({ message: "Укажите startDate и endDate" });
//     }

//     const startStr = (startDate as string).slice(0, 10);
//     const endStr = (endDate as string).slice(0, 10);

//     // Забираем все оплаченные лиды
//     const leads = await AllDataModel.find({
//       "lead.shippingDate": { $gte: startStr, $lte: endStr },
//       "lead.paymentStatus": /оплачен/i,
//     }).lean();

//     // Забираем мету с расходами
//     const metas = await DailyMetaModel.find({
//       date: { $gte: startStr, $lte: endStr },
//     }).lean();

//     let avitoAdSpend = 0;
//     let yandexAdSpend = 0;
//     let otherAdSpend = 0;
//     let otherSpendTotal = 0;

//     metas.forEach((m) => {
//       avitoAdSpend += Number(m.avitoSpend ?? 0);
//       yandexAdSpend += Number(m.yandexSpend ?? 0);
//       otherSpendTotal += Number(m.otherSpend ?? 0);
//     });

//     // Группировка лидов по источникам
//     const avitoLeads = leads.filter(
//       // @ts-ignore
//       (l) => normalizeSource(l.lead.adSource) === "авито"
//     );
//     const yandexLeads = leads.filter(
//       // @ts-ignore
//       (l) => normalizeSource(l.lead.adSource) === "сайт"
//     );
//     const otherLeads = leads.filter(
//       (l) =>
//         // @ts-ignore
//         !["авито", "сайт"].includes(normalizeSource(l.lead.adSource))
//     );

//     // Расчёт показателей
//     const avitoMetrics = computeMetrics(avitoLeads, avitoAdSpend);
//     const yandexMetrics = computeMetrics(yandexLeads, yandexAdSpend);
//     const otherMetrics = computeMetrics(otherLeads, otherAdSpend);
//     const combinedMetrics = computeMetrics(
//       [...avitoLeads, ...yandexLeads],
//       avitoAdSpend + yandexAdSpend
//     );

//     const result = {
//       period: { startDate: startStr, endDate: endStr },
//       metrics: {
//         avito: avitoMetrics,
//         yandex: yandexMetrics,
//         avitoYandexTotal: combinedMetrics,
//         other: otherMetrics,
//       },
//       otherSpendTotal,
//     };

//     return res.json(result);
//   } catch (err: any) {
//     console.error("❌ Ошибка при формировании отчета:", err);
//     return res.status(500).json({ message: err.message });
//   }
// };
