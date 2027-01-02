import express from "express";
import {
  getPurchases,
  getPurchase,
  createPurchase,
  deletePurchase,
} from "../controller/purchase.controller.js";
import { protectAdmin } from "../middlewares/adminAuth.middleware.js";
import { checkSubscription } from "../middlewares/subscription.middleware.js";

const router = express.Router();
router.use(protectAdmin, checkSubscription);

router.get("/", getPurchases);
router.get("/:id", getPurchase);
router.post("/", createPurchase);
router.delete("/:id", deletePurchase);

export default router;
