import express from "express";
import { processUploadedLeads } from "../controllers/processController.js";

const router = express.Router();

router.post("/", processUploadedLeads);

export default router;