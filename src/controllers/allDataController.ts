import { Request, Response } from "express";
import AllData from "../models/AllData";

export const createAllData = async (req: Request, res: Response) => {
  try {
    const { user, lead, finance } = req.body;

    if (!user || !lead || !finance) {
      return res.status(400).json({ message: "Все три блока данных обязательны" });
    }

    const newDoc = new AllData({ user, lead, finance });
    await newDoc.save();

    res.status(201).json(newDoc);
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
};

export const getAllData = async (req: Request, res: Response) => {
  try {
    const allData = await AllData.find();
    res.json(allData);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};
