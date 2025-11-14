import axios from "axios";
import dotenv from "dotenv";
import LeafStation1 from "../model/LeafStation1.js";
import Queue from "../model/Queue.js";
import { isOnline } from "../config/networkCheck.js";

export const createRecord = async (req, res) => {
  try {
    dotenv.config();
    const recordData = req.body;

    const localRecord = await LeafStation1.create(recordData);

    if (recordData.bag_count === 0 && recordData.box_count > 0) {
      const online = await isOnline();
      const envTOKEN = process.env.TEACOOP_TOKEN;
      const headers = {
        Authorization: `Bearer ${envTOKEN}`,
        "Content-Type": "application/json",
      };

      await Queue.create({ recordType: "station1", payload: recordData });

      if (online) {
        try {
          const queuedRecords = await Queue.find({ status: "not-synced", syncedAt: null });
          for (const q of queuedRecords) {
            await axios.post("https://api.teacoop.lk/api/v1/greenleaf", q.payload, { headers });
            await Queue.findByIdAndUpdate(q._id, { status: "synced", syncedAt: new Date() });
          }

          await axios.post("https://api.teacoop.lk/api/v1/greenleaf", recordData, { headers });

          return res.status(201).json({
            success: true,
            message: "Record saved locally and synced to cloud",
            data: localRecord,
          });

        } catch (err) {
          console.error("Cloud sync failed:", err.response?.data || err.message);
          return res.status(200).json({
            success: true,
            message: "Saved locally, added to queue, cloud sync failed",
            data: localRecord,
          });
        }
      } else {
        return res.status(200).json({
          success: true,
          message: "Saved locally and added to queue (offline)",
          data: localRecord,
        });
      }
    } else {
      return res.status(201).json({
        success: true,
        message: "Record saved locally (condition not met for cloud sync)",
        data: localRecord,
      });
    }

  } catch (error) {
    console.error("Error saving record:", error);
    res.status(500).json({ success: false, message: "Failed to save record" });
  }
};


export const getRecords = async (req, res) => {
  try {
    const records = await LeafStation1.find().lean(); // .lean() returns plain JS objects

    res.status(200).json({
      success: true,
      data: records,
    });
  } catch (err) {
    console.error("Error fetching records:", err);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};
