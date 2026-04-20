import DailyCounter from "../models/DailyCounter.js";

// 🔥 SAFE DATE FORMAT (NO LOCALE ISSUE)
const getToday = () => {
  const now = new Date();
  return now.toISOString().split("T")[0]; // YYYY-MM-DD
};

export const checkAndUpdateLimit = async (integration) => {
  try {
    // ❌ safety
    if (!integration || !integration._id) {
      console.log("Invalid integration");
      return false;
    }

    const today = getToday();

    let counter = await DailyCounter.findOne({
      integrationId: integration._id,
      date: today
    });

    if (!counter) {
      counter = await DailyCounter.create({
        integrationId: integration._id,
        date: today,
        count: 0
      });
    }

    const limit = integration.dailyLimit || 0;

    console.log(`👉 ${integration.name} count:`, counter.count);

    if (limit > 0 && counter.count >= limit) {
      return false;
    }

    counter.count += 1;
    await counter.save();

    return true;

  } catch (err) {
    console.log("Daily Limit Error:", err.message);
    return false; // 🔥 never crash system
  }
};