import express from "express";
import { login, register } from "../controllers/authController.js";
import { protect, isAdmin } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/login", login);

// only admin can create users
// router.post("/register", protect, isAdmin, register);
router.post("/register", register);

export default router;