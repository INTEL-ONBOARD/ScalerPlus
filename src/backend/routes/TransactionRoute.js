import express from "express";
import {
  getTransactions,
  getLineSummary,
} from "../controller/TransactionController.js";

const router = express.Router();

// GET /api/transactions?date=YYYY-MM-DD&linename=...&memberid=...
router.get("/", getTransactions);

// GET /api/transactions/line-summary?date=YYYY-MM-DD
router.get("/line-summary", getLineSummary);

export default router;
