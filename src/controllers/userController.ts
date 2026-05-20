// src/controllers/userController.ts
import { Request, Response } from "express";
import { UserModel } from "../models/User";

// ================================
// 📦 Получить всех пользователей
// ================================
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const users = await UserModel.find().sort({ updatedAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

// ================================
// 🔍 поиск по номеру телефона и датам
// ================================

import { TECHNICAL_PHONE_NUMBER } from "../utils/constants";

export const searchUsers = async (req: Request, res: Response) => {
  try {
    const { phone, startDate, endDate, includeTech } = req.query;
    const filter: any = {};
    const andFilters: any[] = [];

    // 🔹 Телефон (по последним 4 цифрам)
    if (phone) {
      const last4 = (phone as string).slice(-4);
      // filter.phone = { $regex: `${last4}$` };
      andFilters.push({ phone: { $regex: `${last4}$` } });
    }

    // 🔹 Даты
    if (startDate || endDate) {
      const dateFilter: any = {};
      if (startDate) dateFilter.$gte = new Date(startDate as string);
      if (endDate) dateFilter.$lte = new Date(endDate as string);
      andFilters.push({ createdAt: dateFilter })
    }

    // 🔹 Фильтрация по техническому номеру
    if (includeTech === "true") {
      // Если запрошено только тех. номера
      andFilters.push({ phone: TECHNICAL_PHONE_NUMBER });
    } else {
      // Все обычные номера, исключаем тех. номер
      andFilters.push({ phone: { $ne: TECHNICAL_PHONE_NUMBER } });
    }

    if (andFilters.length) {
      filter.$and = andFilters;
    }

    const users = await UserModel.find(filter).sort({ createdAt: -1 });
    res.json(users);

  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};


// ================================
// 🔍 Получить одного пользователя по ID
// ================================
export const getUserById = async (req: Request, res: Response) => {
  try {
    const user = await UserModel.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "Пользователь не найден" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

// ================================
// ➕ Создать нового пользователя
// ================================
export const createUser = async (req: Request, res: Response) => {
  try {
    const { name, phone } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ message: "Имя и телефон обязательны" });
    }

    const existingUser = await UserModel.findOne({ phone });
    if (existingUser) {
      return res.status(400).json({ message: "Такой пользователь уже существует" });
    }

    const newUser = new UserModel({ name, phone });
    await newUser.save();

    res.status(201).json(newUser);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

// ================================
// ✏️ Обновить пользователя
// ================================
export const updateUser = async (req: Request, res: Response) => {
  try {
    const { name, phone, orderCount } = req.body;
    const updatedUser = await UserModel.findByIdAndUpdate(
      req.params.id,
      { name, phone, orderCount },
      { new: true }
    );

    if (!updatedUser) return res.status(404).json({ message: "Пользователь не найден" });

    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

// ================================
// ❌ Удалить пользователя
// ================================
export const deleteUser = async (req: Request, res: Response) => {
  try {
    const deleted = await UserModel.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Пользователь не найден" });
    res.json({ message: "Пользователь удалён" });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};
