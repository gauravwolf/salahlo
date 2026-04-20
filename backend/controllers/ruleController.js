import RoutingRule from "../models/RoutingRule.js";

export const getRules = async (req, res) => {
  const rules = await RoutingRule.find().sort({ priority: 1 });
  res.json(rules);
};

export const createRule = async (req, res) => {
  const rule = await RoutingRule.create(req.body);
  res.json(rule);
};

export const deleteRule = async (req, res) => {
  await RoutingRule.findByIdAndDelete(req.params.id);
  res.json({ msg: "Deleted" });
};