import express from "express";
import { createAllData, getAllData } from "../controllers/allDataController";

const router = express.Router();

router.get("/", getAllData);
router.post("/", createAllData);

export default router;
