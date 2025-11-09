import express from "express";
import { createRecord, getRecords, combineRecords } from "../controller/CombineController.js";
const router = express.Router();

router.post("/", createRecord);
router.get("/", getRecords);
router.post("/combine", combineRecords);  

export default router;
