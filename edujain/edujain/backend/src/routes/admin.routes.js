
import { Router } from "express";

import {
  createStudentAccount,
  listStudents,
  getStudent,
  editStudent,
  changeStudentStatus,
  resetStudentPasswordController,
} from "../controllers/student.controller.js";

import { protectMiddleware } from "../middleware/protect.middleware.js";
import { adminMiddleware } from "../middleware/admin.middleware.js";
import lectureRoutes from "./lecture.routes.js";
import assignmentRoutes from "./assignment.routes.js";

const router = Router();

// Every admin route requires authentication and admin privileges.
router.use(protectMiddleware);
router.use(adminMiddleware);

// Student account management
router.post("/students", createStudentAccount);
router.get("/students", listStudents);
router.get("/students/:id", getStudent);
router.patch("/students/:id", editStudent);
router.patch("/students/:id/status", changeStudentStatus);
router.patch("/students/:id/password", resetStudentPasswordController);

router.use("/lectures", lectureRoutes);
router.use("/assignments", assignmentRoutes);

export default router;
