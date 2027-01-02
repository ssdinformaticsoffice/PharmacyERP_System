import express from "express";
import {
  getSales,
  getSale,
  createSale,
  deleteSale,
  getInvoices,
  getInvoice,
} from "../controller/sale.controller.js";
import { protectAdmin } from "../middlewares/adminAuth.middleware.js";
import { checkSubscription } from "../middlewares/subscription.middleware.js";

const router = express.Router();
router.use(protectAdmin, checkSubscription);

router.get("/", getSales);
router.get("/invoices", getInvoices);
router.get("/invoices/:id", getInvoice);
router.get("/:id", getSale);
router.post("/", createSale);
router.delete("/:id", deleteSale);

export default router;
