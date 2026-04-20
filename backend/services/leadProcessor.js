import { getIO } from "../sockets/socket.js";
import { applyRules } from "./ruleEngine.js";
import FieldMapping from "../models/FieldMapping.js";
import { applyMapping } from "./mappingService.js";
import { sendWebhook } from "./webhookService.js";
import LeadLog from "../models/LeadLog.js";
import User from "../models/User.js"; // 🔥 NEW

export const processLeads = async (leads) => {
  const io = getIO();

  for (let lead of leads) {
    try {
      io.emit("lead_processing", lead);

      const integration = await applyRules(lead);
      if (!integration) continue;

      // 🔥 GET USER (for subscription)
      const user = await User.findById(integration.createdBy);

      // 🔥 HARD LIMIT CHECK
      if (
        user &&
        user.plan !== "enterprise" &&
        user.leadsUsed >= user.leadLimit
      ) {
        await LeadLog.create({
          data: lead,
          integrationId: integration._id,
          clientId: user._id,
          status: "failed",
          error: "Daily limit reached"
        });

        io.emit("lead_failed", {
          name: lead.Name || lead.name || "Unknown",
          error: "Daily limit reached"
        });

        continue;
      }

      // 🔁 mapping
      const mappingDoc = await FieldMapping.findOne({
        integrationId: integration._id
      });

      let mappedData = mappingDoc
        ? applyMapping(lead, mappingDoc.mapping)
        : lead;

      // 🔥 normalize keys
      mappedData = {
        name: mappedData.name || mappedData.Name || "",
        mobile: mappedData.mobile || mappedData.Phone || "",
        email: mappedData.email || mappedData.Email || "",
        city: mappedData.city || mappedData.City || "",
        course: mappedData.course || mappedData.Course || "",
        ...mappedData
      };

      // 🔗 send webhook
      const result = await sendWebhook(integration, mappedData);

      // 📝 save log
      await LeadLog.create({
        data: mappedData,
        integrationId: integration._id,
        clientId: integration.createdBy,
        status: result.success ? "success" : "failed",
        response: result.data,
        error: result.error
      });

      // 🔥 INCREMENT USAGE (ONLY ON SUCCESS)
      if (user && result.success) {
        user.leadsUsed += 1;
        await user.save();
      }

      // 🔥 SOCKET UPDATE
      io.emit("lead_done", {
        name: mappedData.name,
        status: result.success ? "success" : "failed"
      });

    } catch (err) {
      await LeadLog.create({
        data: lead,
        status: "failed",
        error: err.message
      });

      io.emit("lead_failed", {
        name: lead.Name || lead.name || "Unknown",
        error: err.message
      });
    }
  }
};