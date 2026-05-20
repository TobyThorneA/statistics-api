import express from "express";
import { getOrderByPhone } from "../controllers/orderController";

const router = express.Router();

router.get("/by-phone", getOrderByPhone);

export default router;