import Lead, { ILead } from "../models/Lead";
import { Request, Response } from "express";

// Получить все заказы
export const getLeads = async (req: Request, res: Response) => {
  try {
    const leads = await Lead.find();
    res.json(leads);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

// Получить заказ по ID
export const getLeadById = async (req: Request, res: Response) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ message: "Lead not found" });
    res.json(lead);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

// Создать новый заказ
export const createLead = async (req: Request, res: Response) => {
  try {
    const newLead = new Lead(req.body);
    await newLead.save();
    res.status(201).json(newLead);
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
};

// Обновить заказ
export const updateLead = async (req: Request, res: Response) => {
  try {
    const updatedLead = await Lead.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedLead) return res.status(404).json({ message: "Lead not found" });
    res.json(updatedLead);
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
};

// Удалить заказ
export const deleteLead = async (req: Request, res: Response) => {
  try {
    const deletedLead = await Lead.findByIdAndDelete(req.params.id);
    if (!deletedLead) return res.status(404).json({ message: "Lead not found" });
    res.json({ message: "Lead deleted" });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};
