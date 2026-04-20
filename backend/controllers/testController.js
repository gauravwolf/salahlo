import { applyRules } from "../services/ruleEngine.js";

export const testRuleEngine = async (req, res) => {
  try {
    const lead = req.body;

    const integration = await applyRules(lead);

    if (!integration) {
      return res.json({ msg: "No integration available" });
    }

    res.json({
      selected: integration.name
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};