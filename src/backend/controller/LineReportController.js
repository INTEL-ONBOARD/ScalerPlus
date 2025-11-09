import LeafStation2 from "../model/LeafStation2.js";
import { generateReport } from "../report/LineReportGenerator.js";

export const generateLineReport = async (req, res) => {
  try {
    const { createdAt, transportlinename } = req.body;

    if (!createdAt || !transportlinename) {
      return res.status(400).json({
        success: false,
        message: "Missing date or transport line",
      });
    }

    // ✅ Convert date string to Date object and create a date range
    const startOfDay = new Date(createdAt);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(createdAt);
    endOfDay.setHours(23, 59, 59, 999);

    // ✅ Fetch all records from the given line & within the date range
    const records = await LeafStation2.find({
      transportlinename,
      createdAt: { $gte: startOfDay, $lte: endOfDay },
    });

    if (records.length === 0) {
      return res.json({
        success: false,
        message: "No records found for given filters",
      });
    }

    // ✅ Generate PDF
    const file = await generateReport({
      createdAt,
      transportlinename,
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
