import { leadQueue } from "../services/queue.js";

export const processUploadedLeads = async (req, res) => {
  try {
    const leads = req.body.data;

    if (!leads) {
      return res.status(400).json({ msg: "No data provided" });
    }

    // 🔥 queue me daal diya (processing background me hogi)
    await leadQueue.add("processLeads", { leads });

    res.json({
      msg: "Leads added to queue"
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};