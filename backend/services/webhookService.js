import axios from "axios";

export const sendWebhook = async (integration, payload) => {
  try {
    // ❌ no webhook URL
    if (!integration?.webhookUrl) {
      return {
        success: false,
        error: "Webhook URL missing"
      };
    }

    const res = await axios.post(integration.webhookUrl, payload, {
      timeout: 5000 // 🔥 prevent hanging
    });

    return {
      success: true,
      data: res.data
    };

  } catch (err) {
    console.error("Webhook Error:", err.message);

    return {
      success: false,
      error: err.message || "Webhook failed"
    };
  }
};