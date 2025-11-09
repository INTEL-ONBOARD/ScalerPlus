import express from "express";
import { getAllMembers, getMemberById } from "../controller/MemberController.js";

const router = express.Router();

router.get("/", getAllMembers);
router.get("/:id", getMemberById);

export default router;
