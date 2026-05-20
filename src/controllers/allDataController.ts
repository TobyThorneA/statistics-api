// src/controllers/allDataController.ts
import { Request, Response } from "express";
import { AllDataModel } from "../models/AllData";
import { UserModel } from "../models/User";
import { DailyMetaModel } from "../models/DailyMeta";
import { normalizePhone } from "../utils/normalizePhone";
import { TECHNICAL_PHONE_NUMBER } from "../utils/constants";

interface FinanceWithMetrics {
  salePrice: number;
  deliveryIncome: number;
  bouquetCost: number;
  deliveryExpense: number;
  extraExpenses: number;
  profit: number;
  profitAfterAds: number;
  businessROI: number;
  advertisingROI: number;
  ROMI: number;
  adsExpense: number;
}

export const createAllData = async (req: Request, res: Response) => {
  try {
    const { user, lead, finance, dailyMeta } = req.body;

    if (!user || !lead || !finance) {
      return res.status(400).json({ message: "Все три блока данных обязательны" });
    }

    // -------------------------------
    // 1️⃣ Вычисляем финансы с метриками
    // -------------------------------
    const computedFinance: FinanceWithMetrics = {
      salePrice: +finance.salePrice || 0,
      deliveryIncome: +finance.deliveryIncome || 0,
      bouquetCost: +finance.bouquetCost || 0,
      deliveryExpense: +finance.deliveryExpense || 0,
      extraExpenses: +finance.extraExpenses || 0,
      profit: 0,
      profitAfterAds: 0,
      businessROI: 0,
      advertisingROI: 0,
      ROMI: 0,
      adsExpense: 0,
    };

    // прибыль до рекламы
    computedFinance.profit =
      computedFinance.salePrice +
      computedFinance.deliveryIncome -
      (computedFinance.bouquetCost +
        computedFinance.deliveryExpense +
        computedFinance.extraExpenses);

    // -------------------------------
    // 2️⃣ Нормализуем телефон
    // -------------------------------
    const normalizedPhone = normalizePhone(user.phone);
    const formattedPhone =
      normalizedPhone.length === 11
        ? "+" + normalizedPhone
        : "+7" + normalizedPhone.slice(-10);

    // -------------------------------
    // 3️⃣ Находим или создаём пользователя
    // -------------------------------
    let existingUser: any;

    if (formattedPhone === TECHNICAL_PHONE_NUMBER) {
      existingUser = await UserModel.findOne({ phone: formattedPhone, name: user.name });
    } else {
      existingUser = await UserModel.findOne({ phone: formattedPhone });
    }

    if (!existingUser) {
      existingUser = new UserModel({
        name: user.name,
        phone: formattedPhone,
        orderCount: 0,
      });
    }

    // -------------------------------
    // 4️⃣ Увеличиваем счетчик заказов
    // -------------------------------
    existingUser.orderCount = (existingUser.orderCount || 0) + 1;
    await existingUser.save();

    // -------------------------------
    // 5️⃣ Приводим даты к Date
    // -------------------------------
    if (lead.orderDate) lead.orderDate = new Date(lead.orderDate);
    if (lead.shippingDate) lead.shippingDate = new Date(lead.shippingDate);

    // -------------------------------
    // 6️⃣ Создаём заказ
    // -------------------------------
    const newOrder = new AllDataModel({
      user: existingUser._id,
      lead,
      finance: computedFinance,
      dailyMeta,
    });

    await newOrder.save();

    // -------------------------------
    // 7️⃣ Обновляем DailyMeta по дате доставки
    // -------------------------------
    const shippingDay =
      lead.shippingDate instanceof Date
        ? lead.shippingDate.toISOString().slice(0, 10)
        : typeof lead.shippingDate === "string"
        ? lead.shippingDate.slice(0, 10)
        : null;

    if (shippingDay) {
      await DailyMetaModel.updateOne(
        { date: shippingDay },
        { $inc: { sales: computedFinance.salePrice + computedFinance.deliveryIncome, salesCount: 1 } },
        { upsert: true }
      );
    }

    res.status(201).json(newOrder);
  } catch (error) {
    console.error("Ошибка при создании заказа:", error);
    res.status(400).json({ message: (error as Error).message });
  }
};

// ================================
// 📦 Получить все заказы
// ================================
export const getAllData = async (req: Request, res: Response) => {
  try {
    const allData = await AllDataModel.find();
    res.json(allData);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

// ================================
// 📦 Получить заказы по дате доставки
// ================================
export const getAllDataByDateShipping = async (req: Request, res: Response) => {
  try {
    const { startDate, endDate, paymentStatus, completionStatus } = req.query;
    if (!startDate || !endDate) return res.status(400).json({ message: "Укажите диапазон дат" });

    const start = new Date(startDate as string);
    start.setHours(0,0,0,0);

    const end = new Date(endDate as string);
    end.setHours(23, 59, 59, 999);

    const filter: any = { "lead.shippingDate": { $gte: start, $lte: end } };
    if (paymentStatus) filter["lead.paymentStatus"] = { $regex: `^${paymentStatus}$`, $options: "i" };
    if (completionStatus) filter["lead.completionStatus"] = { $regex: `^${completionStatus}$`, $options: "i" };

    const records = await AllDataModel.find(filter);
    if (!records.length) return res.status(404).json({ message: "Записи не найдены" });

    res.status(200).json(records);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// ================================
// 📦 Получить все заказы пользователя
// ================================
export const getAllOrdersByUser = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    if (!userId) return res.status(400).json({ message: "Не указан ID пользователя" });

    const orders = await AllDataModel.find({ user: userId }).sort({ createdAt: -1 });
    if (!orders.length) return res.status(404).json({ message: "У пользователя нет заказов" });

    res.json(orders);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// ================================
// 📦 Обновить заказ
// ================================
export const updateAllData = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { lead, finance } = req.body;

    if (!lead && !finance) return res.status(400).json({ message: "Нет данных для обновления" });

    const existing = await AllDataModel.findById(id);
    if (!existing) return res.status(404).json({ message: "Запись не найдена" });

    if (finance) {
      const updatedFinance: FinanceWithMetrics = {
        salePrice: +finance.salePrice || 0,
        deliveryIncome: +finance.deliveryIncome || 0,
        bouquetCost: +finance.bouquetCost || 0,
        deliveryExpense: +finance.deliveryExpense || 0,
        extraExpenses: +finance.extraExpenses || 0,
        adsExpense: +finance.adsExpense || 0,
        profit: 0,
        profitAfterAds: 0,
        businessROI: 0,
        advertisingROI: 0,
        ROMI: 0,
      };

      updatedFinance.profit =
        updatedFinance.salePrice + updatedFinance.deliveryIncome -
        (updatedFinance.bouquetCost + updatedFinance.deliveryExpense + updatedFinance.extraExpenses);

      updatedFinance.profitAfterAds = updatedFinance.profit - updatedFinance.adsExpense;

      updatedFinance.businessROI = (updatedFinance.bouquetCost + updatedFinance.deliveryExpense + updatedFinance.extraExpenses) !== 0
        ? (updatedFinance.profit / (updatedFinance.bouquetCost + updatedFinance.deliveryExpense + updatedFinance.extraExpenses)) * 100
        : 0;

      updatedFinance.advertisingROI = (updatedFinance.bouquetCost + updatedFinance.deliveryExpense + updatedFinance.extraExpenses + updatedFinance.adsExpense) !== 0
        ? (updatedFinance.profitAfterAds / (updatedFinance.bouquetCost + updatedFinance.deliveryExpense + updatedFinance.extraExpenses + updatedFinance.adsExpense)) * 100
        : 0;

      updatedFinance.ROMI = updatedFinance.adsExpense !== 0 ? (updatedFinance.profit / updatedFinance.adsExpense) * 100 : 0;

      existing.finance = { ...existing.finance, ...updatedFinance };
    }

    if (lead) existing.lead = { ...existing.lead, ...lead };

    await existing.save();

    res.json({ message: "Данные обновлены", data: existing });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
