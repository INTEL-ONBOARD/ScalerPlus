import express from "express";
import {
  getTransactions,
  getLineSummary,
  getDistinctLines,
  getLineRouteReport,
} from "../controller/TransactionController.js";

const router = express.Router();

// GET /api/transactions?date=YYYY-MM-DD&linename=...&memberid=...
router.get("/", getTransactions);

// GET /api/transactions/line-summary?date=YYYY-MM-DD
router.get("/line-summary", getLineSummary);

// GET /api/transactions/distinct-lines
router.get("/distinct-lines", getDistinctLines);

// GET /api/transactions/line-route-report?date=YYYY-MM-DD&linename=...
router.get("/line-route-report", getLineRouteReport);

export default router;
