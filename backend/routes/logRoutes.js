import express from "express";
import {
  retryFailed,
  getAllLogs,
  getMyLogs,
  getLogStats
} from "../controllers/logController.js";

import { protect, isAdmin } from "../middlewares/authMiddleware.js";

const router = express.Router();

// 🔥 ADMIN ONLY
router.get("/", protect, isAdmin, getAllLogs);
router.post("/retry", protect, isAdmin, retryFailed);

// 👤 CLIENT
router.get("/my", protect, getMyLogs);

// 📊 stats
router.get("/stats", protect, isAdmin, getLogStats);

export default router;