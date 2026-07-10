import express from "express";
import { createRecord, getRecords, combineRecords, lookupMember } from "../controller/CombineController.js";
const router = express.Router();

router.post("/", createRecord);
router.get("/", getRecords);
router.post("/combine", combineRecords);  
router.get("/lookup/:memberId", lookupMember);

export default router;
