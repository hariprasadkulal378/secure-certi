import express from "express";
import { verifyCertificate } from "../controllers/verificationController.js";

const router = express.Router();
router.get("/:certificateId", verifyCertificate);

export default router;

