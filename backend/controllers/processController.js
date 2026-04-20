import { processLeads } from "../services/leadProcessor.js";

export const processUploadedLeads = async (req, res) => {
  try {
    const leads = req.body.data;

    if (!leads || leads.length === 0) {
      return res.status(400).json({ msg: "No data provided" });
    }

    // 🔥 DIRECT PROCESS (NO REDIS)
    await processLeads(leads);

    res.json({
      msg: "Leads processed successfully"
    });

  } catch (err) {
    console.error("PROCESS ERROR:", err); // 🔥 IMPORTANT
    res.status(500).json({ error: err.message });
  }
};