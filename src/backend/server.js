import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectDB } from "./config/db.js";
import station1Routes from "./routes/Station1Route.js";
import station2Routes from "./routes/Station2Route.js";
import combinedleafRoutes from "./routes/CombinedLeafRoute.js";
import memberRoutes from "./routes/MemberRoute.js";
import localMemberRoutes from "./routes/LocalMemberRoute.js";
import localLineRoutes from "./routes/LocalLineRoute.js";
import lineRoutes from "./routes/LineRoute.js";
import loginLogRoutes from "./routes/LoginLogRoute.js";
import { login } from "./controller/AuthController.js";
import { startSyncJob } from "./service/SyncService.js";
import { generateLineReport } from "./controller/LineReportController.js";
import { generateDailyReport } from "./controller/DailyReportController.js";
import weightController from "./controller/WeightController.js";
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

// --- Connect to MongoDB
connectDB();

// --- Routes
app.use("/api/station1", station1Routes);
app.use("/api/station2", station2Routes);
app.use("/api/combinedleaf", combinedleafRoutes);
app.use("/api/members", memberRoutes);
app.use("/api/lines", lineRoutes);
app.use("/api/localmembers", localMemberRoutes);
app.use("/api/locallines", localLineRoutes);
app.use("/api/loginlogs", loginLogRoutes);
app.post("/api/login", login);

app.get("/api/weight/stream", weightController.streamWeight.bind(weightController));

app.post("/generatelinereport", generateLineReport);
app.post("/generatedailyreport", generateDailyReport);

// ✅ Serve PDFs statically
app.use("/reports", express.static(path.resolve("reports")));

// --- Start background sync job
startSyncJob();

// --- Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
