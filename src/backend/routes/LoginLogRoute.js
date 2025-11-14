import express from "express";
import { logLogin } from "../controller/LoginLogController.js";

const router = express.Router();

router.post("/", logLogin);

export default router;
