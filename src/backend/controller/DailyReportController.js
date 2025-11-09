import LeafStation2 from "../model/LeafStation2.js";
import { generateReport } from "../report/DailyReportGenerator.js";

export const generateDailyReport = async (req, res) => {
  try {
    const { createdAt } = req.body;

    if (!createdAt) {
      return res.status(400).json({
        success: false,
        message: "Missing date",
      });
    }

    
    const startOfDay = new Date(createdAt);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(createdAt);
    endOfDay.setHours(23, 59, 59, 999);

    
    const records = await LeafStation2.find({
      createdAt: { $gte: startOfDay, $lte: endOfDay },
    });

    if (records.length === 0) {
      return res.json({
        success: false,
        message: "No records found for given filters",
      });
    }

    const file = await generateReport({
      createdAt,
      records,
    });

    res.json({ success: true, file });
  } catch (error) {
    console.error("Error generating line report:", error);
    res
      .status(500)
      .json({ success: false, message: error.message });
  }
};
