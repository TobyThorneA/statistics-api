// src/models/DailyMeta.ts
import { Schema, model, InferSchemaType } from "mongoose";

const DailyMetaSchema = new Schema(
  {
    date: { type: String, required: true, unique: true }, // YYYY-MM-DD
    sales: { type: Number, default: 0 },                  // Сумма продаж
    salesCount: { type: Number, default: 0 },            // Кол-во продаж (J)
    yandexSpend: { type: Number, default: 0 },
    avitoSpend: { type: Number, default: 0 },
    otherSpend: { type: Number, default: 0 },
    purchaseCost: {type: Number, default:0},
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// 🔹 Виртуалы (чтобы всегда пересчитывались)
DailyMetaSchema.virtual("adSpend").get(function (this: any) {
  return (this.yandexSpend ?? 0) + (this.avitoSpend ?? 0);
});

DailyMetaSchema.virtual("totalSpend").get(function (this: any) {
  return this.adSpend + ((this.otherSpend ?? 0) + (this.purchaseCost ?? 0));
});

export type DailyMetaType = InferSchemaType<typeof DailyMetaSchema>;
export const DailyMetaModel = model<DailyMetaType>("DailyMeta", DailyMetaSchema);
