import { leadQueue } from "../services/queue.js";
import { processLeads } from "../services/leadProcessor.js";

export const processUploadedLeads = async (req, res) => {
  try {
    const leads = req.body.data;

    if (!leads || leads.length === 0) {
      return res.status(400).json({ msg: "No data provided" });
    }

    // 🔥 PRODUCTION SAFE LOGIC
    if (process.env.NODE_ENV === "production") {
      // ❌ Redis skip
      await processLeads(leads);

      return res.json({
        msg: "Leads processed instantly (no queue)"
      });
    }

    // 🔥 LOCAL DEV → queue use karo
    await leadQueue.add("processLeads", { leads });

    res.json({
      msg: "Leads added to queue"
    });

  } catch (err) {
    console.error("Process Error:", err);
    res.status(500).json({ error: err.message });
  }
};