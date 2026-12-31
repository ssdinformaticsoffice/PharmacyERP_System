
import express from "express";
import cors from "cors";
import morgan from "morgan";

import SuperAdminrouter from "./routes/superAdmin.routes.js";

const app = express();

// Middlewares FIRST
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));



// Routes AFTER middleware
app.use("/api/super-admin", SuperAdminrouter);

export default app;
