import express from "express";
import {
  getMedicines,
  getMedicine,
  createMedicine,
  updateMedicine,
  deleteMedicine,
  adjustStock,
} from "../controller/medicine.controller.js";
import { protectAdmin } from "../middlewares/adminAuth.middleware.js";
import { checkSubscription } from "../middlewares/subscription.middleware.js";

const router = express.Router();
router.use(protectAdmin, checkSubscription);

router.get("/", getMedicines);
router.get("/:id", getMedicine);
router.post("/", createMedicine);
router.put("/:id", updateMedicine);
router.post("/:id/adjust-stock", adjustStock);
router.patch("/:id/stock", adjustStock);
router.delete("/:id", deleteMedicine);

export default router;
