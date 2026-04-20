import Integration from "../models/Integration.js";
import { checkAndUpdateLimit } from "./dailyLimitService.js";

export const getAvailableIntegration = async () => {
  const integrations = await Integration.find({
    isActive: true
  }).sort({ priority: 1 });

  for (let integration of integrations) {
    const allowed = await checkAndUpdateLimit(integration);

    if (allowed) {
      return integration;
    }
  }

  return null; // no available integration
};