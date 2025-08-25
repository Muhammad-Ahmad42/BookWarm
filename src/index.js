import express from "express";
import dotenv from "dotenv/config";
import authRoutes from "./routes/authRoutes.js";
import bookRoutes from "./routes/bookRoutes.js";
import { connectDB } from "./lib/db.js";
import cors from "cors";

const app = express();
app.use(express.json());
app.use(cors());
const PORT = process.env.PORT || 5000;

console.log("bookRoutes import:", bookRoutes);

app.use("/api/auth", authRoutes);
app.use("/api/books", bookRoutes);

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    connectDB();
});
