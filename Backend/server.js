import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import morgan from "morgan";
import app from "./app.js";
import connectDB from "./config/db.js";

dotenv.config();

const PORT = process.env.PORT || 3000;

connectDB();
// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

// Welcome Route
app.get("/", (req, res) => {
  res.send("Pharmacy ERP API is running successfully.................👌!");
});

// Start Server
app.listen(PORT, () => {
  console.log("Hello Vishal........❤️");
  console.log(`Pharmacy ERP Server running on port ${PORT}`);
});