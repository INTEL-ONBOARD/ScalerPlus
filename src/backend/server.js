import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectDB, pool } from "./config/db.js"; 
import station1Routes from "./routes/Station1Route.js";
import station2Routes from "./routes/Station2Route.js";
import combinedleafRoutes from "./routes/CombinedLeafRoute.js";
import memberRoutes from "./routes/MemberRoute.js";
import lineRoutes from "./routes/LineRoute.js";
import { login } from "./controller/AuthController.js";
import { startSyncJob } from "./service/SyncService.js";
import { generateLineReport } from "./controller/LineReportController.js";
import { generateDailyReport } from "./controller/DailyReportController.js";
import weightController from "./controller/WeightController.js";
import transactionRoutes from "./routes/TransactionRoute.js";
import path from "path";

dotenv.config();

const app = express();

// --- CORS: must be before routes and body parser
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
}));

// --- Body parser
app.use(express.json());

// --- Routes
app.use("/api/station1", station1Routes);
app.use("/api/station2", station2Routes);
app.use("/api/combinedleaf", combinedleafRoutes);
app.use("/api/members", memberRoutes);
app.use("/api/lines", lineRoutes);
app.use("/api/transactions", transactionRoutes);
app.post("/api/login", login);

app.get("/api/weight/stream", weightController.streamWeight.bind(weightController));

app.post("/generatelinereport", generateLineReport);
app.post("/generatedailyreport", generateDailyReport);


app.get("/api/dropdown/users", async (req, res) => {
  try {
    const [rows] = await pool.execute("SELECT Username FROM usersdata WHERE Username IS NOT NULL");
    res.json({ success: true, data: rows.map(r => r.Username) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});


app.get("/api/dropdown/lines", async (req, res) => {
  try {
    const [rows] = await pool.execute("SELECT LineName FROM linedblog WHERE LineName IS NOT NULL");
    res.json({ success: true, data: rows.map(r => r.LineName) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get("/api/dropdown/lines-details", async (req, res) => {
  try {
    const [rows1] = await pool.execute("SELECT LineName, LineMaster FROM linedblog WHERE LineName IS NOT NULL");
    let rows2 = [];
    try {
      [rows2] = await pool.execute("SELECT LineName, LineMaster FROM linemasterdata WHERE LineName IS NOT NULL");
    } catch (e) {}
    const lineMap = {};
    rows2.forEach(r => { if (r.LineName) lineMap[r.LineName.trim()] = r.LineMaster || ""; });
    rows1.forEach(r => { if (r.LineName) lineMap[r.LineName.trim()] = r.LineMaster || lineMap[r.LineName.trim()] || ""; });
    const result = Object.keys(lineMap).map(name => ({
      LineName: name,
      LineMaster: lineMap[name]
    }));
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});
// =========================================================

// ✅ Serve PDFs statically
app.use("/reports", express.static(path.resolve("reports")));

// --- Start background sync job
// startSyncJob();

// --- Connect to MySQL and Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB(); // Wait until MySQL is connected
    app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
  } catch (error) {
    console.error("❌ Failed to start the server due to database connection issue.");
  }
};

startServer();