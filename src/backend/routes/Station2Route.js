import express from "express";
import { createStation2Record, getStation2Logs, getStation2Lookup } from "../controller/Station2Controller.js";
const router = express.Router();

router.get("/logs", getStation2Logs);
router.get("/lookup/:memberId", getStation2Lookup);
router.post("/", createStation2Record);

export default router;
