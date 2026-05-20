// src/controllers/dailyMetaController.ts
import { Request, Response } from "express";
import { DailyMetaModel } from "../models/DailyMeta";

// Получить все записи
export const getDailyMeta = async (req: Request, res: Response) => {
  try {
    const metas = await DailyMetaModel.find().sort({ date: -1 });
    res.json(metas);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

// Выбор данных по дате
export const getDailyMetaByDate = async (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    if (!startDate || !endDate) return res.status(400).json({ message: "Укажите диапазон дат" });

    const start = (req.query.startDate as string).slice(0, 10)
    const end = (req.query.endDate as string).slice(0, 10)
    
    const record = await DailyMetaModel.find({ date: { $gte: start, $lte: end } });
    if (!record) return res.status(404).json({ message: "Запись не найдена" });
    
    res.json(record);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// Создать запись
export const createDailyMeta = async (req: Request, res: Response) => {
  try {
    const newMeta = new DailyMetaModel(req.body);
    await newMeta.save();
    res.status(201).json(newMeta);
  } catch (error: any) {
    // Если уникальный индекс сработал
    if (error.code === 11000) {
      return res.status(409).json({ message: "Запись с такой датой уже существует" });
    }
    res.status(400).json({ message: error.message });
  }
};


// Обновить запись
export const updateDailyMeta = async (req: Request, res: Response) => {
  try {
    const updated = await DailyMetaModel.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: "Record not found" });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
};

// Удалить запись
export const deleteDailyMeta = async (req: Request, res: Response) => {
  try {
    const deleted = await DailyMetaModel.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Record not found" });
    res.json({ message: "Record deleted" });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};
