import DailyCounter from "../models/DailyCounter.js";

// ✅ Get today's date (India safe)
const getToday = () => {
  const now = new Date();
  return now.toLocaleDateString("en-CA"); // YYYY-MM-DD
};

// ✅ Check + increment limit
export const checkAndUpdateLimit = async (integration) => {
  try {
    const today = getToday();

    // 🔍 find existing counter
    let counter = await DailyCounter.findOne({
      integrationId: integration._id,
      date: today
    });

    // 🆕 create if not exists
    if (!counter) {
      counter = await DailyCounter.create({
        integrationId: integration._id,
        date: today,
        count: 0
      });
    }

    console.log(`👉 ${integration.name} count:`, counter.count);

    // ❌ limit reached
    if (counter.count >= integration.dailyLimit) {
      return false;
    }

    // ✅ increment
    counter.count += 1;
    await counter.save();

    return true;

  } catch (err) {
    console.log("Daily Limit Error:", err.message);
    return false;
  }
};