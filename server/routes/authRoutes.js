import express from "express";
import { upload } from "../middlewares/upload.js";

import { registerUser, loginUser } from "../controllers/authControllers.js";

const router = express.Router();

// 🔐 Auth Routes
router.post("/register", upload.single("profile_pic"), registerUser);
router.post("/login", loginUser);

export default router;
