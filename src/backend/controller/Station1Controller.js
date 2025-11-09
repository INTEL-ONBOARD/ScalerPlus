import LeafStation1 from "../model/LeafStation1.js";

export const createRecord = async (req, res) => {
  try {
    const record = await LeafStation1.create(req.body);
    res.status(201).json({ success: true, data: record });
  } catch (error) {
    console.error("Error saving record:", error);
    res.status(500).json({ success: false, message: "Failed to save record" });
  }
};

export const getRecords = async (req, res) => {
  try {
    // Fetch all records from the collection
    const records = await LeafStation1.find().lean(); // .lean() returns plain JS objects

    res.status(200).json({
      success: true,
      data: records, // send all records to frontend
    });
  } catch (err) {
    console.error("Error fetching records:", err);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};
