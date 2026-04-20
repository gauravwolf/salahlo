import LeadLog from "../models/LeadLog.js";
import Integration from "../models/Integration.js";
import { sendWebhook } from "../services/webhookService.js";


// 🔁 RETRY FAILED LEADS
export const retryFailed = async (req, res) => {
  try {
    const failedLogs = await LeadLog.find({
      status: "failed",
      retryCount: { $lt: 3 }
    });

    for (let log of failedLogs) {
      const integration = await Integration.findById(log.integrationId);

      if (!integration) continue; // safety

      const result = await sendWebhook(integration, log.data);

      log.retryCount += 1;

      if (result.success) {
        log.status = "success";
      }

      log.response = result.data;
      log.error = result.error;

      await log.save();
    }

    res.json({
      msg: "Retry completed",
      totalRetried: failedLogs.length
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};



// 📊 ADMIN: GET ALL LOGS
export const getAllLogs = async (req, res) => {
  try {
    const logs = await LeadLog.find()
      .sort({ createdAt: -1 })
      .limit(100);

    res.json(logs);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};



// 👤 CLIENT: GET ONLY THEIR LOGS
export const getMyLogs = async (req, res) => {
  try {
    const logs = await LeadLog.find({
      clientId: req.user.id // 🔥 key line
    })
      .sort({ createdAt: -1 });

    res.json(logs);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};



// 📈 ANALYTICS (OPTIONAL UPGRADE)
export const getLogStats = async (req, res) => {
  try {
    const total = await LeadLog.countDocuments();
    const success = await LeadLog.countDocuments({ status: "success" });
    const failed = await LeadLog.countDocuments({ status: "failed" });

    res.json({ total, success, failed });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};