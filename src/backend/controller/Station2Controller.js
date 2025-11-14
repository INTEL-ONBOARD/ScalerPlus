import axios from "axios";
import LeafStation1 from "../model/LeafStation1.js";
import LeafStation2 from "../model/LeafStation2.js";
import CombinedLeaf from "../model/CombinedLeaf.js";
import Queue from "../model/Queue.js";
import { isOnline } from "../config/networkCheck.js";
import dotenv from "dotenv";


export const createStation2Record = async (req, res) => {
  try {
    dotenv.config();
    const recordData = req.body;
    const online = await isOnline();
    const envTOKEN = process.env.TEACOOP_TOKEN;

    const localRecord = await LeafStation2.create(recordData);
    await Queue.create({ recordType: "station2", payload: recordData });
    await CombinedLeaf.deleteMany({
      membernumber: recordData.membernumber,
      transportlinename: recordData.transportlinename,
    });

    if (online) {
      try {
        const headers = {
          Authorization: `Bearer ${envTOKEN}`,
          "Content-Type": "application/json",
        };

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
          message: "Saved locally, but failed to sync to cloud (queued)",
        });
      }
    } else {
      return res.status(200).json({
        success: true,
        message: "Saved locally and added to queue (offline)",
      });
    }
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};
