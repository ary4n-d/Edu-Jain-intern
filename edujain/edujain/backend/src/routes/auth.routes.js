import { Router } from "express";

import {
  login,
  getCurrentUser,
  changePassword,
} from "../controllers/auth.controller.js";

import {
  protectMiddleware,
} from "../middleware/protect.middleware.js";

const router = Router();

// Public route
router.post("/login", login);

// Protected routes
router.get("/me", protectMiddleware, getCurrentUser);

router.post(
  "/change-password",
  protectMiddleware,
  changePassword
);

export default router;