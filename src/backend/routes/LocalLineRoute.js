import express from "express";
import { getAllLines, getLineById, syncLines } from "../controller/LocalLIneController.js";

const router = express.Router();

router.get("/sync", syncLines); 
router.get("/", getAllLines);
router.get("/:id", getLineById);

export default router;
