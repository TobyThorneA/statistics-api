import { InferSchemaType, model, Schema } from "mongoose";
import { TECHNICAL_PHONE_NUMBER } from "../utils/constants";



const UserSchema = new Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    orderCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// 🔹 Уникальный индекс для всех номеров, кроме технического
UserSchema.index(
  { phone: 1 },
  { unique: true, partialFilterExpression: { phone: { $ne: TECHNICAL_PHONE_NUMBER } } }
);

export type UserType = InferSchemaType<typeof UserSchema>;
export const UserModel = model<UserType>("User", UserSchema);
