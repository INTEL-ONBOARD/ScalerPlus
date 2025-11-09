import express from "express";
import { getAllLines, getLineById } from "../controller/LineController.js";

const router = express.Router();

router.get("/", getAllLines);
router.get("/:id", getLineById);

export default router;
