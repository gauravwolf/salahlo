import LeadLog from "../models/LeadLog.js";

export const getAnalytics = async (req, res) => {
  try {
    const total = await LeadLog.countDocuments();
    const success = await LeadLog.countDocuments({ status: "success" });
    const failed = await LeadLog.countDocuments({ status: "failed" });

    // 🔥 daily
    const daily = await LeadLog.aggregate([
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // 🔥 top cities
    const topCities = await LeadLog.aggregate([
      {
        $group: {
          _id: "$data.city",
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // 🔥 top courses
    const topCourses = await LeadLog.aggregate([
      {
        $group: {
          _id: "$data.course",
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // 🔥 success rate
    const successRate = total
      ? ((success / total) * 100).toFixed(2)
      : 0;

    res.json({
      total,
      success,
      failed,
      successRate,
      daily,
      topCities,
      topCourses
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};