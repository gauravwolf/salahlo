import express from "express";
import {
  createIntegration,
  getIntegrations,
  updateIntegration,
  deleteIntegration
} from "../controllers/integrationController.js";

import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/", protect, createIntegration);
router.get("/", protect, getIntegrations);
router.put("/:id", protect, updateIntegration);
router.delete("/:id", protect, deleteIntegration);

export default router;