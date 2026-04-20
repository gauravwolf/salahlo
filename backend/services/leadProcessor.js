import { getIO } from "../sockets/socket.js";
import { applyRules } from "./ruleEngine.js";
import FieldMapping from "../models/FieldMapping.js";
import { applyMapping } from "./mappingService.js";
import { sendWebhook } from "./webhookService.js";
import LeadLog from "../models/LeadLog.js";
import User from "../models/User.js";

export const processLeads = async (leads) => {
  let io;

  // 🔥 SAFE SOCKET
  try {
    io = getIO();
  } catch {
    io = null;
  }

  for (let lead of leads) {
    try {
      if (io) io.emit("lead_processing", lead);

      const integration = await applyRules(lead);
      if (!integration) continue;

      const user = await User.findById(integration.createdBy);

      // 🔥 SAFE DEFAULTS
      const leadsUsed = user?.leadsUsed || 0;
      const leadLimit = user?.leadLimit || 0;
      const plan = user?.plan || "free";

      // 🔥 LIMIT CHECK
      if (
        user &&
        plan !== "enterprise" &&
        leadLimit > 0 &&
        leadsUsed >= leadLimit
      ) {
        await LeadLog.create({
          data: lead,
          integrationId: integration._id,
          clientId: user._id,
          status: "failed",
          error: "Daily limit reached"
        });

        if (io) {
          io.emit("lead_failed", {
            name: lead.Name || lead.name || "Unknown",
            error: "Daily limit reached"
          });
        }

        continue;
      }

      // 🔁 mapping
      const mappingDoc = await FieldMapping.findOne({
        integrationId: integration._id
      });

      let mappedData = mappingDoc
        ? applyMapping(lead, mappingDoc.mapping)
        : lead;

      // 🔥 normalize
      mappedData = {
        name: mappedData?.name || mappedData?.Name || "",
        mobile: mappedData?.mobile || mappedData?.Phone || "",
        email: mappedData?.email || mappedData?.Email || "",
        city: mappedData?.city || mappedData?.City || "",
        course: mappedData?.course || mappedData?.Course || "",
        ...mappedData
      };

      const result = await sendWebhook(integration, mappedData);

      await LeadLog.create({
        data: mappedData,
        integrationId: integration._id,
        clientId: integration.createdBy,
        status: result?.success ? "success" : "failed",
        response: result?.data,
        error: result?.error
      });

      // 🔥 SAFE INCREMENT
      if (user && result?.success) {
        user.leadsUsed = leadsUsed + 1;
        await user.save();
      }

      if (io) {
        io.emit("lead_done", {
          name: mappedData.name,
          status: result?.success ? "success" : "failed"
        });
      }

    } catch (err) {
      console.error("LEAD ERROR:", err.message);

      await LeadLog.create({
        data: lead,
        status: "failed",
        error: err.message
      });

      if (io) {
        io.emit("lead_failed", {
          name: lead.Name || lead.name || "Unknown",
          error: err.message
        });
      }
    }
  }
};