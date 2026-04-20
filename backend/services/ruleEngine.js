import RoutingRule from "../models/RoutingRule.js";
import Integration from "../models/Integration.js";
import { checkAndUpdateLimit } from "./dailyLimitService.js";

// 🔥 priority order
const PRIORITY = ["city", "state", "course", "source", "utm"];

export const applyRules = async (lead) => {
  const rules = await RoutingRule.find().populate("integrationId");

  // 🔥 rule matching
  for (let type of PRIORITY) {
    const matchedRule = rules.find(
      r => r.type === type && r.value === lead[type]
    );

    if (matchedRule) {
      const integration = matchedRule.integrationId;

      // ✅ check daily limit
      const allowed = await checkAndUpdateLimit(integration);

      if (allowed) {
        return integration;
      }
    }
  }

  // ❗ fallback (priority based)
  const fallback = await Integration.find({ isActive: true })
    .sort({ priority: 1 });

  for (let integration of fallback) {
    const allowed = await checkAndUpdateLimit(integration);

    if (allowed) {
      return integration;
    }
  }

  return null;
};