import express from "express";
import { exportCertificates, exportVerificationLogs } from "../controllers/exportController.js";
import { authorize, protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(protect, authorize("super-admin", "admin"));
router.get("/certificates", exportCertificates);
router.get("/verification-logs", exportVerificationLogs);

export default router;

