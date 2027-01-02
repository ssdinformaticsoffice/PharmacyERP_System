import express from "express";
import {
  getEnquiries,
  getEnquiry,
  updateEnquiry,
  deleteEnquiry,
  submitPublicEnquiry,
} from "../controller/enquiry.controller.js";
import { protectAdmin } from "../middlewares/adminAuth.middleware.js";
import { checkSubscription } from "../middlewares/subscription.middleware.js";

const router = express.Router();

router.post("/public", submitPublicEnquiry);

router.use(protectAdmin, checkSubscription);

router.get("/", getEnquiries);
router.get("/:id", getEnquiry);
router.put("/:id", updateEnquiry);
router.patch("/:id", updateEnquiry);
router.delete("/:id", deleteEnquiry);

export default router;
