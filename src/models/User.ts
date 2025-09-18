import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  phone: string;
  // позже реализуем роли для пользователей.
  // password?: string;
  // rol?: "admin" | "manager" | "viewer";
}

const UserSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true, unique: true },
    // позже реализуем роли для пользователей.
    // password: { type: String, required: true },
    // role: { type: String, enum: ["admin", "manager", "viewer"], default: "viewer" },
  },
  { timestamps: true }
);

export default mongoose.model<IUser>("User", UserSchema);
