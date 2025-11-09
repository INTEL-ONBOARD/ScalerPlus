import axios from "axios";
import LeafStation1 from "../model/LeafStation1.js";
import LeafStation2 from "../model/LeafStation2.js";
import Queue from "../model/Queue.js";
import { isOnline } from "../config/networkCheck.js";

export const createStation2Record = async (req, res) => {
  try {
    const recordData = req.body;
    const online = await isOnline();

    // 🧩 Step 1: Always save locally
    const localRecord = await LeafStation2.create(recordData);

    // 🧩 Step 2: If online, try syncing with cloud
    if (online) {
      try {
        const token = "eyJhbGciOiJSUzI1NiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICIxa0ZvVVpzaVpndHBleHhzSGg0RW92XzlkdmtvRTl6bkhOYU9ZT0FYdjlrIn0.eyJleHAiOjE3NjI2ODczNDIsImlhdCI6MTc2MjY1MTM0MiwianRpIjoiZTNlMTk4MDYtMjkwMi00ZTdkLTk0ZmQtZDgxZWU3ZTNhY2MyIiwiaXNzIjoiaHR0cHM6Ly9pYW0uY29kZWh1Yi5sazo4NDQzL3JlYWxtcy9lcnAiLCJhdWQiOlsicmVhbG0tbWFuYWdlbWVudCIsImFjY291bnQiXSwic3ViIjoiN2M0OTdhMDQtY2JlYy00NThiLWEyZjItNmEwODFkYWJjOGRjIiwidHlwIjoiQmVhcmVyIiwiYXpwIjoidGVhLWNvb3AiLCJzaWQiOiIyZmU2OTgwMS1mMDVkLTQ3M2EtOTViMC0xYjdhZTM4ZTA4MzMiLCJhY3IiOiIxIiwiYWxsb3dlZC1vcmlnaW5zIjpbIioiXSwicmVhbG1fYWNjZXNzIjp7InJvbGVzIjpbInBlcm1pc3Npb246Y3JlYXRlOm1lbWJlciIsInBlcm1pc3Npb246ZGVsZXRlOmxpbmVtYXN0ZXJmb3JtIiwicGVybWlzc2lvbjp2aWV3OmdyZWVubGVhZiIsInBlcm1pc3Npb246dmlldzp0aGlyZHBhcnR5bWVtYmVyIiwicGVybWlzc2lvbjpkZWxldGU6bWVtYmVyIiwicGVybWlzc2lvbjpjcmVhdGU6bGluZW1hc3RlciIsInBlcm1pc3Npb246Y3JlYXRlOmFkZGl0aW9uIiwicGVybWlzc2lvbjp2aWV3OmxvYW4iLCJwZXJtaXNzaW9uOnZpZXc6ZmFjdG9yeSIsInBlcm1pc3Npb246dXBkYXRlOnVzZXIiLCJwZXJtaXNzaW9uOmNyZWF0ZTpyYXRlIiwicGVybWlzc2lvbjpkZWxldGU6ZmFjdG9yeSIsInBlcm1pc3Npb246Y3JlYXRlOmJhbmsiLCJwZXJtaXNzaW9uOmRlbGV0ZTpzYWxhcnljb21wb25lbnQiLCJwZXJtaXNzaW9uOnZpZXc6bWVtYmVybGluZXMiLCJwZXJtaXNzaW9uOnZpZXc6c2V0dGluZ3MiLCJwZXJtaXNzaW9uOmRlbGV0ZTptZW1iZXJsaW5lIiwidW1hX2F1dGhvcml6YXRpb24iLCJwZXJtaXNzaW9uOmNyZWF0ZTpiYW5rYnJhbmNoIiwicGVybWlzc2lvbjp2aWV3OnJhdGUiLCJwZXJtaXNzaW9uOnZpZXc6bWVtYmVyIiwicGVybWlzc2lvbjp2aWV3OmluY29tZXJlcG9ydHMiLCJwZXJtaXNzaW9uOnZpZXc6YWRkaXRpb24iLCJwZXJtaXNzaW9uOnZpZXc6cm9sZXMiLCJwZXJtaXNzaW9uOmNyZWF0ZTphY2NvdW50IiwicGVybWlzc2lvbjpjcmVhdGU6ZmFjdG9yeSIsInBlcm1pc3Npb246dXBkYXRlOmxpbmVtYXN0ZXIiLCJwZXJtaXNzaW9uOnZpZXc6ZGVkdWN0aW9uIiwicGVybWlzc2lvbjp2aWV3OmJhbmsiLCJwZXJtaXNzaW9uOnZpZXc6dXNlciIsInBlcm1pc3Npb246dXBkYXRlOmRlZHVjdGlvbiIsInBlcm1pc3Npb246ZGVsZXRlOmFkZGl0aW9uIiwicGVybWlzc2lvbjp1cGRhdGU6c2FsYXJ5Y29tcG9uZW50IiwicGVybWlzc2lvbjp1cGRhdGU6YmFuayIsInBlcm1pc3Npb246Y3JlYXRlOnVzZXIiLCJwZXJtaXNzaW9uOnVwZGF0ZTpncmVlbmxlYWYiLCJwZXJtaXNzaW9uOmRlbGV0ZTpncmVlbmxlYWYiLCJwZXJtaXNzaW9uOmRlbGV0ZTpiYW5rYnJhbmNoIiwicGVybWlzc2lvbjp2aWV3OmxpbmVtYXN0ZXJmb3JtIiwicGVybWlzc2lvbjpkZWxldGU6ZGVkdWN0aW9uIiwicGVybWlzc2lvbjp1cGRhdGU6bG9hbiIsInBlcm1pc3Npb246ZGVsZXRlOnJhdGUiLCJwZXJtaXNzaW9uOnVwZGF0ZTphZGRpdGlvbiIsInBlcm1pc3Npb246dmlldzpzYWxhcnljb21wb25lbnQiLCJwZXJtaXNzaW9uOnZpZXc6aW5jb21lIiwicGVybWlzc2lvbjpjcmVhdGU6ZGVkdWN0aW9uIiwib2ZmbGluZV9hY2Nlc3MiLCJwZXJtaXNzaW9uOnVwZGF0ZTpyYXRlIiwicGVybWlzc2lvbjpkZWxldGU6bG9hbiIsInBlcm1pc3Npb246dmlldzphY2NvdW50IiwicGVybWlzc2lvbjp1cGRhdGU6YmFua2JyYW5jaCIsInBlcm1pc3Npb246dXBkYXRlOmxpbmVtYXN0ZXJmb3JtIiwicGVybWlzc2lvbjpjcmVhdGU6bG9hbiIsInBlcm1pc3Npb246dXBkYXRlOm1lbWJlciIsInBlcm1pc3Npb246Y3JlYXRlOmdyZWVubGVhZiIsInBlcm1pc3Npb246dmlldzpiYW5rYnJhbmNoIiwicGVybWlzc2lvbjpjcmVhdGU6c2FsYXJ5Y29tcG9uZW50IiwicGVybWlzc2lvbjpjcmVhdGU6bGluZW1hc3RlcmZvcm0iLCJwZXJtaXNzaW9uOnZpZXc6bGluZW1hc3RlciIsInBlcm1pc3Npb246Y3JlYXRlOnRoaXJkcGFydHlncmVlbmxlYWYiLCJwZXJtaXNzaW9uOmRlbGV0ZTpiYW5rIiwicGVybWlzc2lvbjpjcmVhdGU6bWVtYmVybGluZSIsInBlcm1pc3Npb246dXBkYXRlOmZhY3RvcnkiLCJwZXJtaXNzaW9uOnZpZXc6cm9sZSIsInBlcm1pc3Npb246dXBkYXRlOm1lbWJlcmxpbmUiLCJwZXJtaXNzaW9uOmRlbGV0ZTpsaW5lbWFzdGVyIiwicGVybWlzc2lvbjp1cGRhdGU6YWNjb3VudCIsImRlZmF1bHQtcm9sZXMtZXJwIiwicGVybWlzc2lvbjp2aWV3OnJlcG9ydCJdfSwicmVzb3VyY2VfYWNjZXNzIjp7InJlYWxtLW1hbmFnZW1lbnQiOnsicm9sZXMiOlsidmlldy1yZWFsbSIsInZpZXctaWRlbnRpdHktcHJvdmlkZXJzIiwibWFuYWdlLWlkZW50aXR5LXByb3ZpZGVycyIsImltcGVyc29uYXRpb24iLCJyZWFsbS1hZG1pbiIsImNyZWF0ZS1jbGllbnQiLCJtYW5hZ2UtdXNlcnMiLCJxdWVyeS1yZWFsbXMiLCJ2aWV3LWF1dGhvcml6YXRpb24iLCJxdWVyeS1jbGllbnRzIiwicXVlcnktdXNlcnMiLCJtYW5hZ2UtZXZlbnRzIiwibWFuYWdlLXJlYWxtIiwidmlldy1ldmVudHMiLCJ2aWV3LXVzZXJzIiwidmlldy1jbGllbnRzIiwibWFuYWdlLWF1dGhvcml6YXRpb24iLCJtYW5hZ2UtY2xpZW50cyIsInF1ZXJ5LWdyb3VwcyJdfSwiYWNjb3VudCI6eyJyb2xlcyI6WyJtYW5hZ2UtYWNjb3VudCIsIm1hbmFnZS1hY2NvdW50LWxpbmtzIiwidmlldy1wcm9maWxlIl19fSwic2NvcGUiOiJlbWFpbCBwcm9maWxlIiwiZmFjdG9yeV9pZCI6MSwiZW1haWxfdmVyaWZpZWQiOmZhbHNlLCJuYW1lIjoiVGVhIGNvb3AiLCJwcmVmZXJyZWRfdXNlcm5hbWUiOiJ0ZWFjb29wQGNvZGVodWIubGsiLCJnaXZlbl9uYW1lIjoiVGVhIiwiZmFtaWx5X25hbWUiOiJjb29wIiwiZW1haWwiOiJ0ZWFjb29wQGNvZGVodWIubGsifQ.sXf2zbkxl7YJGHfCFUc8djE-o-grtMYatb8gjMG-SlZwCYxnji6NGMDfSwMySKTOKcWl1-mKnB4JE6lLta3wWKmwx4HWkRaUGBgp0I9eyZMJOO2IlKMiA-2LicSbzUTJt9Hh2kXyKWSugiaSQfweqi1WggCnNBv-dryqmNqsld5smINkcVjqXz8SkyEAZ6JKlLhQ59G3V9sGp2-GVApYE2wEoe9LsSg0sXVf83fwPRsgm8EBq0ZJmb6DVFFyaST2x6A6-I3mWoOuxEQ8gVs9tbD4WHZyDtADiEQuZFYhUToiKwEsNJI-VOk7mMR_40u3_QzlsD9cDUJYKSdmhG9-xA";//process.env.TEACOOP_API_TOKEN; // ✅ store token in .env file

        const headers = {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        };

        // --- 2.1 Push any queued records first
        const queuedRecords = await Queue.find();
        for (const q of queuedRecords) {
          await axios.post("https://api.teacoop.lk/api/v1/greenleaf", q.payload, { headers });
          await Queue.findByIdAndDelete(q._id);
        }

        // --- 2.2 Then push the current record
        await axios.post("https://api.teacoop.lk/api/v1/greenleaf", recordData, { headers });

        return res.status(201).json({
          success: true,
          message: "Record saved locally and synced to cloud",
          data: localRecord,
        });
      } catch (err) {
        console.error("Cloud sync failed:", err.response?.data || err.message);
        // --- Queue if cloud sync fails
        await Queue.create({ recordType: "station2", payload: recordData });
        return res.status(200).json({
          success: true,
          message: "Saved locally, but failed to sync to cloud (queued)",
        });
      }
    } else {
      // 🧩 Step 3: Offline — store in Queue
      await Queue.create({ recordType: "station2", payload: recordData });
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
