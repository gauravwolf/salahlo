import mongoose from "mongoose";

const routingRuleSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ["city", "state", "course", "source", "utm"],
    required: true
  },

  value: {
    type: String,
    required: true
  },

  integrationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Integration",
    required: true
  },

  priority: {
    type: Number,
    default: 1
  }
});

export default mongoose.model("RoutingRule", routingRuleSchema);