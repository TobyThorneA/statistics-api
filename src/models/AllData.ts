import mongoose, { Schema, Document } from "mongoose";

export interface IAllData extends Document {
  user: {
    _id: mongoose.Types.ObjectId;
    name: string;
    phone: string;
  };
  lead: {
    _id: mongoose.Types.ObjectId;
    orderDate: string;
    shippingDate?: string;
    deliveryTime?: string;
    source?: string;
    customerName: string;
    customerPhone: string;
    recipientName?: string;
    recipientPhone?: string;
    deliveryAddress?: string;
    event?: string;
    orderStructure?: string;
    orderNote?: string;
    salePrice?: number;
    deliveryCost?: number;
    bouquetCost?: number;
    purchasePrice?: number;
    extraExpenses?: number;
    paymentStatus?: string;
    completionStatus?: string;
  };
  finance: {
    _id: mongoose.Types.ObjectId;
    salePrice?: number;
    deliveryCost?: number;
    bouquetCost?: number;
    purchasePrice?: number;
    extraExpenses?: number;
    profit?: number;
    date?: string;
  };
}

const AllDataSchema: Schema = new Schema(
  {
    user: {
      _id: { type: Schema.Types.ObjectId, default: () => new mongoose.Types.ObjectId() },
      name: { type: String, required: true },
      phone: { type: String, required: true },
    },
    lead: {
      _id: { type: Schema.Types.ObjectId, default: () => new mongoose.Types.ObjectId() },
      orderDate: { type: String, required: true },
      shippingDate: { type: String },
      deliveryTime: { type: String },
      source: { type: String },
      customerName: { type: String, required: true },
      customerPhone: { type: String, required: true },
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
    finance: {
      _id: { type: Schema.Types.ObjectId, default: () => new mongoose.Types.ObjectId() },
      salePrice: { type: Number, default: 0 },
      deliveryCost: { type: Number, default: 0 },
      bouquetCost: { type: Number, default: 0 },
      purchasePrice: { type: Number, default: 0 },
      extraExpenses: { type: Number, default: 0 },
      profit: { type: Number, default: 0 },
      date: { type: String },
    },
  },
  { timestamps: true }
);

export default mongoose.model<IAllData>("AllData", AllDataSchema);
