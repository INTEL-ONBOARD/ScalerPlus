import express from "express";
import { getAllMembers, getMemberById, syncMembers } from "../controller/LocalMemberController.js";

const router = express.Router();

router.get("/sync", syncMembers); 
router.get("/", getAllMembers);
router.get("/:id", getMemberById);

export default router;
