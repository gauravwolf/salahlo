import axios from "axios";

export const sendWebhook = async (integration, payload) => {
  try {
    const res = await axios.post(integration.webhookUrl, payload);

    return {
      success: true,
      data: res.data
    };

  } catch (err) {
    return {
      success: false,
      error: err.message
    };
  }
};