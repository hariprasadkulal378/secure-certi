import express from "express";
import { getDashboardStats } from "../controllers/dashboardController.js";
import { authorize, protect } from "../middlewares/authMiddleware.js";

const router = express.Router();
router.get("/stats", protect, authorize("super-admin", "admin"), getDashboardStats);

export default router;

