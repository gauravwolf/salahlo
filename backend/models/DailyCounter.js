import mongoose from "mongoose";

const dailyCounterSchema = new mongoose.Schema({
  integrationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Integration"
  },
  date: {
    type: String // YYYY-MM-DD format
  },
  count: {
    type: Number,
    default: 0
  }
});

export default mongoose.model("DailyCounter", dailyCounterSchema);