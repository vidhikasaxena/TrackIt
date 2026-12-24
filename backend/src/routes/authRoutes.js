
import express from "express";

import {
    googleLogin,
    getCurrentUser,
    logout
} from "../controllers/authController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import { loginRateLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

router.post("/google", loginRateLimiter, googleLogin);

router.get("/me", authMiddleware, getCurrentUser);

router.post("/logout", logout);

export default router;
