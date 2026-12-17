
import { Router } from "express";

import {
  createLectureController,
  listLecturesController,
  getLectureController,
  updateLectureController,
  updateLectureStatusController,
  deleteLectureController,
} from "../controllers/lecture.controller.js";

import { protectMiddleware } from "../middleware/protect.middleware.js";
import { adminMiddleware } from "../middleware/admin.middleware.js";

const router = Router();

// Every lecture-management endpoint requires an admin.
router.use(protectMiddleware);
router.use(adminMiddleware);

router.post("/", createLectureController);
router.get("/", listLecturesController);
router.get("/:id", getLectureController);
router.patch("/:id", updateLectureController);
router.patch("/:id/status", updateLectureStatusController);
router.delete("/:id", deleteLectureController);

export default router;
