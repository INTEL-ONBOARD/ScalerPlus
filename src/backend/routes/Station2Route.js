import express from "express";
import { createStation2Record } from "../controller/Station2Controller.js";
const router = express.Router();

router.post("/", createStation2Record);

export default router;
