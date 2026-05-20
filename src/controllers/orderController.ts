import { Request, Response } from "express";
import { UserModel } from "../models/User";
import { AllDataModel } from "../models/AllData";
import { normalizePhone } from "../utils/normalizePhone";



export const getOrderByPhone = async (req: Request, res: Response) => {
  try{
    const { phone } = req.query;
    if(!phone) return res.status(400).json({message: 'Номер телефона обязателен'});

    const cleanPhone = normalizePhone(phone as string);

    // Ищем пользователя по "очищенному" номеру
    const users = await UserModel.find();
    const user = users.find(u => normalizePhone(u.phone ?? "") === cleanPhone);
    
    // const user = await UserModel.findOne({ phone });   
    if(!user) return res.status(404).json({message: 'Пользователь не найден'}); 

    const orders = await AllDataModel.find({ user: user._id}).populate('dailyMeta');

    res.json({ user, orders });

  } catch (error) {
    res.status(500).json({ message: (error as Error).message})
  }
}