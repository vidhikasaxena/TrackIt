
import express from "express";

import { parseJobDescription } from "../controllers/aiController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { rateLimiter } from "../middleware/rateLimiter.js";
import { matchResume } from "../controllers/aiController.js";
import uploadResume from "../middleware/uploadResume.js";

const router = express.Router();

router.use(authMiddleware);

router.use(rateLimiter);

router.post("/parse-jd", parseJobDescription);
router.post("/resume-match", uploadResume, matchResume);

export default router;
