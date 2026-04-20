import express from "express";
import { uploadExcel } from "../controllers/uploadController.js";
import { upload } from "../middlewares/uploadMiddleware.js";

const router = express.Router();

router.post("/", upload.single("file"), uploadExcel);

export default router;