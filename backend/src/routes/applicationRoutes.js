
import express from "express";

import {getApplicationById,getAllApplication,createApplication,updateApplication,deleteApplication} from "../controllers/applicationController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import { rateLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

router.use(authMiddleware);

router.use(rateLimiter);

router.get("/", getAllApplication);
router.get("/:id", getApplicationById);
router.post("/", createApplication);
router.put("/:id", updateApplication);
router.delete("/:id", deleteApplication);

export default router;
