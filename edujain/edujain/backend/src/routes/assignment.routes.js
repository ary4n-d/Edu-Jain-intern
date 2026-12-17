
import { Router } from "express";

import {
  assignLectureController,
  getLectureAssignmentsController,
  getStudentAssignmentsController,
  listAssignmentsController,
  changeAssignmentStatusController,
} from "../controllers/assignment.controller.js";

const router = Router();

router.get("/", listAssignmentsController);
router.patch("/:assignmentId/status", changeAssignmentStatusController);
router.get("/lectures/:lectureId", getLectureAssignmentsController);
router.post("/lectures/:lectureId", assignLectureController);
router.get("/students/:studentId", getStudentAssignmentsController);

export default router;
