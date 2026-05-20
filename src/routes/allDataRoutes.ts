import express from "express";
import { createAllData, getAllData, getAllDataByDateShipping, getAllOrdersByUser, updateAllData } from "../controllers/allDataController";

const router = express.Router();

router.get("/", getAllData);
router.get("/byDate", getAllDataByDateShipping);
router.post("/", createAllData);
router.put("/:id", updateAllData);
router.get("/byUser/:userId", getAllOrdersByUser);

export default router;
