import mongoose from "mongoose";

const leadLogSchema = new mongoose.Schema({
  data: Object,

  integrationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Integration"
  },

  status: {
    type: String,
    enum: ["success", "failed"],
    default: "success"
  },

  clientId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User"
  },
  response: Object,
  error: String,

   retryCount: {
    type: Number,
    default: 0
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model("LeadLog", leadLogSchema);