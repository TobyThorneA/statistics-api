// src/models/AvitoToken.ts
import { Schema, model, Document } from 'mongoose';

export interface IAvitoToken extends Document {
accessToken: string;
refreshToken?: string;
expiresAt: Date;
scope?: string;
}

const AvitoTokenSchema = new Schema({
accessToken: { type: String, required: true },
refreshToken: { type: String },
expiresAt: { type: Date, required: true },
scope: { type: String },
}, { timestamps: true });

export const AvitoToken = model('AvitoToken', AvitoTokenSchema);
