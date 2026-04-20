import mongoose from "mongoose";

const fieldMappingSchema = new mongoose.Schema({
  integrationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Integration",
    required: true
  },

  mapping: {
    name: String,
    mobile: String,
    email: String,
    course: String,
    state: String,
    city: String,
    district: String,
    country: String,
    campus: String,
    utm_source: String,
    utm_medium: String,
    utm_campaign: String,
    utm_id: String,
    utm_term: String,
    utm_content: String
  }
});

export default mongoose.model("FieldMapping", fieldMappingSchema);