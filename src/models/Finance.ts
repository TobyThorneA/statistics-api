import mongoose, { Schema, Document } from "mongoose";

export interface IFinance extends Document {
  leadId: string; // ссылка на заказ
  salePrice: number;
  deliveryCost: number;
  bouquetCost: number;
  purchasePrice: number;
  extraExpenses: number;
  profit: number;
  date: string;
}

const FinanceSchema: Schema = new Schema(
  {
    leadId: { type: mongoose.Schema.Types.ObjectId, ref: "Lead", required: true },
    salePrice: { type: Number, default: 0 },
    deliveryCost: { type: Number, default: 0 },
    bouquetCost: { type: Number, default: 0 },
    purchasePrice: { type: Number, default: 0 },
    extraExpenses: { type: Number, default: 0 },
    profit: { type: Number, default: 0 },
    date: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model<IFinance>("Finance", FinanceSchema);
