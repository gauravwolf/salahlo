import mongoose from "mongoose";

const integrationSchema = new mongoose.Schema({
  name: { type: String, required: true },

  webhookUrl: { type: String, required: true },

  apiKey: String,
  accessKey: String,
  campusId: String,

  isActive: { type: Boolean, default: true },

  priority: { type: Number, default: 1 },

  dailyLimit: { type: Number, default: 100 },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model("Integration", integrationSchema);