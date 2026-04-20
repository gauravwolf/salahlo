import RoutingRule from "../models/RoutingRule.js";
import Integration from "../models/Integration.js";
import { checkAndUpdateLimit } from "./dailyLimitService.js";

const PRIORITY = ["city", "state", "course", "source", "utm"];

export const applyRules = async (lead) => {
  const rules = await RoutingRule.find().populate("integrationId");

  // 🔥 SAFE LEAD (case normalize)
  const safeLead = {
    city: lead.city || lead.City || "",
    state: lead.state || lead.State || "",
    course: lead.course || lead.Course || "",
    source: lead.source || lead.Source || "",
    utm: lead.utm || lead.UTM || ""
  };

  // 🔥 rule matching
  for (let type of PRIORITY) {
    const matchedRule = rules.find(
      r => r.type === type && r.value === safeLead[type]
    );

    if (matchedRule && matchedRule.integrationId) {
      const integration = matchedRule.integrationId;

      try {
        const allowed = await checkAndUpdateLimit(integration);
        if (allowed) return integration;
      } catch (err) {
        console.error("Limit check error:", err.message);
      }
    }
  }

  // 🔥 fallback
  const fallback = await Integration.find({ isActive: true })
    .sort({ priority: 1 });

  for (let integration of fallback) {
    if (!integration) continue;

    try {
      const allowed = await checkAndUpdateLimit(integration);
      if (allowed) return integration;
    } catch (err) {
      console.error("Fallback error:", err.message);
    }
  }

  return null;
};