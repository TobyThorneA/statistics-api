// src/models/AllData.ts
import { Schema, model, InferSchemaType, Types } from "mongoose";

const FinanceSchema = new Schema(
  {
    salePrice: { type: Number, default: 0 },         // Продажа (с клиента)
    deliveryIncome: { type: Number, default: 0 },    // Доход с доставки
    bouquetCost: { type: Number, default: 0 },       // Себестоимость букета
    deliveryExpense: { type: Number, default: 0 },   // Расход на доставку
    extraExpenses: { type: Number, default: 0 },     // Прочие расходы

    profit: { type: Number, default: 0 },         // Прибыль без учёта рекламы
    profitAfterAds: { type: Number, default: 0 }, // Прибыль с учётом рекламы

    businessROI: { type: Number, default: 0 },       // ROI бизнесовый (прибыль ÷ себестоимость)
    advertisingROI: { type: Number, default: 0 },    // ROI с учётом рекламы
    ROMI: { type: Number, default: 0 },              // ROMI рекламный
  },
  { _id: false }
);

const AllDataSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },

    lead: {
      _id: { type: Schema.Types.ObjectId, default: () => new Types.ObjectId() },
      orderDate: { type: Date, required: true },
      shippingDate: { type: Date },
      deliveryTime: { type: String },
      source: { type: String },
      adSource: { type: String },
      customerName: { type: String, required: true },
      customerPhone: { type: String, required: true },
      recipientName: { type: String },
      recipientPhone: { type: String },
      deliveryAddress: { type: String },
      event: { type: String },
      orderStructure: { type: String },
      orderNote: { type: String },
      paymentStatus: { type: String, default: "не оплачен" },
      completionStatus: { type: String, default: "не начат" },
    },

    finance: FinanceSchema,
    dailyMeta: { type: Schema.Types.ObjectId, ref: "DailyMeta" },
  },
  { timestamps: true }
);

export type AllDataType = InferSchemaType<typeof AllDataSchema>;
export const AllDataModel = model<AllDataType>("AllData", AllDataSchema);
