import Finance, { IFinance } from "../models/Finance";
import { Request, Response } from "express";

// Получить все финансы
export const getFinances = async (req: Request, res: Response) => {
  try {
    const finances = await Finance.find().populate("leadId");
    res.json(finances);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

// Получить запись по ID
export const getFinanceById = async (req: Request, res: Response) => {
  try {
    const finance = await Finance.findById(req.params.id).populate("leadId");
    if (!finance) return res.status(404).json({ message: "Finance not found" });
    res.json(finance);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

// Создать запись
export const createFinance = async (req: Request, res: Response) => {
  try {
    const newFinance = new Finance(req.body);
    await newFinance.save();
    res.status(201).json(newFinance);
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
};

// Обновить запись
export const updateFinance = async (req: Request, res: Response) => {
  try {
    const updatedFinance = await Finance.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedFinance) return res.status(404).json({ message: "Finance not found" });
    res.json(updatedFinance);
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
};

// Удалить запись
export const deleteFinance = async (req: Request, res: Response) => {
  try {
    const deletedFinance = await Finance.findByIdAndDelete(req.params.id);
    if (!deletedFinance) return res.status(404).json({ message: "Finance not found" });
    res.json({ message: "Finance deleted" });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};
