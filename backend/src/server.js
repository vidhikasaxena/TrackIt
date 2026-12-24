
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";

import applicationRoutes from "./routes/applicationRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import { connectDB } from "./config/db.js";
import aiRoutes from "./routes/aiRoutes.js";
import { startReminderScheduler } from "./jobs/reminderScheduler.js";


dotenv.config();

const app = express();
const port = process.env.PORT || 5001;

app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
}));

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/ai", aiRoutes);

connectDB().then(() => {

    startReminderScheduler();

    app.listen(port, () => {
        console.log(`Server is running on port ${port}`);
    });

}).catch((error) => {
    console.error("Database connection failed:", error);
    process.exit(1);
});