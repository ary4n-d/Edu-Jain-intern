import { Router } from "express";
import { getDatabaseStatus } from "../config/database.js";

const router = Router();

router.get("/", (req, res) => {
  const databaseStatus = getDatabaseStatus();

  const databaseConnected = databaseStatus === 1;

  return res.status(databaseConnected ? 200 : 503).json({
    success: databaseConnected,
    message: databaseConnected
      ? "Edujain API is running"
      : "Database is not connected",
    data: {
      api: "running",
      database: databaseConnected ? "connected" : "disconnected",
    },
  });
});

export default router;