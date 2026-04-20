import express from "express";
import { testRuleEngine } from "../controllers/testController.js";

const router = express.Router();

// 🔥 Rule Engine Test
router.post("/test-rule", testRuleEngine);

export default router;