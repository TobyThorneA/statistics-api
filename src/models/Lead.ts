import mongoose, { Schema, Document } from "mongoose";

export interface ILead extends Document {
  orderDate: string;
  shippingDate: string;
  deliveryTime: string;
  source: string;
  customerName: string;
  customerPhone: string;
  recipientName: string;
  recipientPhone: string;
  deliveryAddress: string;
  event?: string;
  orderStructure?: string;
  orderNote?: string;
  salePrice: number;
  deliveryCost: number;
  bouquetCost: number;
  purchasePrice: number;
  extraExpenses: number;
  paymentStatus: string;
  completionStatus: string;
}

const LeadSchema: Schema = new Schema(
  {
    orderDate: { type: String, required: true },
    shippingDate: { type: String },
    deliveryTime: { type: String },
    source: { type: String },
    customerName: { type: String },
    customerPhone: { type: String },
    recipientName: { type: String },
    recipientPhone: { type: String },
    deliveryAddress: { type: String },
    event: { type: String },
    orderStructure: { type: String },
    orderNote: { type: String },
    salePrice: { type: Number, default: 0 },
    deliveryCost: { type: Number, default: 0 },
    bouquetCost: { type: Number, default: 0 },
    purchasePrice: { type: Number, default: 0 },
    extraExpenses: { type: Number, default: 0 },
    paymentStatus: { type: String, default: "не оплачен" },
    completionStatus: { type: String, default: "не начат" },
  },
  { timestamps: true }
);

export default mongoose.model<ILead>("Lead", LeadSchema);
