import express from "express";
import { createRecord, getRecords } from "../controller/Station1Controller.js";
const router = express.Router();

router.post("/", createRecord);
router.get("/", getRecords); 

export default router;
