// src/routes/reportsRoutes.ts
import express from "express";
import { getReport } from "../controllers/reportsController";

const router = express.Router();

router.get("/", getReport);

export default router;

