import express from "express";
import {
  getRules,
  createRule,
  deleteRule
} from "../controllers/ruleController.js";

import RoutingRule from "../models/RoutingRule.js"; // 🔥 needed for reorder

const router = express.Router();

// ✅ GET all rules
router.get("/", getRules);

// ✅ CREATE rule
router.post("/", createRule);

// ✅ DELETE rule
router.delete("/:id", deleteRule);

// 🔥 REORDER (NEW)
router.post("/reorder", async (req, res) => {
  try {
    const rules = req.body;

    for (let rule of rules) {
      await RoutingRule.findByIdAndUpdate(rule._id, {
        priority: rule.priority
      });
    }

    res.json({ msg: "Priorities updated" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;