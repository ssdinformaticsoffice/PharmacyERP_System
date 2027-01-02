import express from "express";
import cors from "cors";

import SuperAdminrouter from "./superadmin/routes/superadmin.routes.js";
import pharmacyRouter from "./routes/pharmacy.routes.js";
import adminRouter from "./routes/admin.routes.js";
import medicineRouter from "./routes/medicine.routes.js";
import categoryRouter from "./routes/category.routes.js";
import customerRouter from "./routes/customer.routes.js";
import supplierRouter from "./routes/supplier.routes.js";
import purchaseRouter from "./routes/purchase.routes.js";
import saleRouter from "./routes/sale.routes.js";
import enquiryRouter from "./routes/enquiry.routes.js";
import { notFound, errorHandler } from "./utils/error.js";

const app = express();
app.set("etag", false);
app.use((req, res, next) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate");
  res.set("Pragma", "no-cache");
  res.set("Expires", "0");
  next();
});

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Pharmacy ERP API is running successfully",
  });
});

app.use("/api/super-admin", SuperAdminrouter);
app.use("/api/pharmacy", pharmacyRouter);
app.use("/api/admin", adminRouter);
app.use("/api/medicines", medicineRouter);
app.use("/api/categories", categoryRouter);
app.use("/api/customers", customerRouter);
app.use("/api/suppliers", supplierRouter);
app.use("/api/purchases", purchaseRouter);
app.use("/api/sales", saleRouter);
app.use("/api/enquiries", enquiryRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
