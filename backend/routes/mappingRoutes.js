import express from "express";
import { saveMapping, getMapping } from "../controllers/mappingController.js";

const router = express.Router();

router.post("/", saveMapping);
router.get("/:integrationId", getMapping);

export default router;