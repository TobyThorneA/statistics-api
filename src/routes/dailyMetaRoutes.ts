// src/routes/dailyMetaRoutes.ts
import express from "express";
import { getDailyMeta, createDailyMeta, deleteDailyMeta, updateDailyMeta, getDailyMetaByDate } from "../controllers/dailyMetaController";

const router = express.Router();

router.get("/", getDailyMeta);
router.post("/", createDailyMeta);
router.delete("/:id", deleteDailyMeta);
router.patch("/:id", updateDailyMeta);
router.put("/:id", updateDailyMeta);
router.get("/byDate", getDailyMetaByDate);

export default router;
