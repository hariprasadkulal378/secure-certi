import express from "express";
import {
  bulkUploadCertificates,
  createCertificate,
  deleteCertificate,
  getCertificatePdfByTemplate,
  getCertificateById,
  listCertificates,
  previewCertificate,
  sendBulkEmails,
  shareByEmail
} from "../controllers/certificateController.js";
import { authorize, protect } from "../middlewares/authMiddleware.js";
import { upload } from "../middlewares/uploadMiddleware.js";
import { validateRequest } from "../middlewares/validateRequest.js";
import { bulkEmailValidator, createCertificateValidator } from "../validators/certificateValidators.js";

const router = express.Router();

router.use(protect, authorize("super-admin", "admin"));
router.get("/", listCertificates);
router.post("/preview", upload.single("signature"), createCertificateValidator, validateRequest, previewCertificate);
router.post("/", upload.single("signature"), createCertificateValidator, validateRequest, createCertificate);
router.post("/bulk-upload", upload.single("file"), bulkUploadCertificates);
router.post("/bulk-email", bulkEmailValidator, validateRequest, sendBulkEmails);
router.get("/:certificateId/pdf", getCertificatePdfByTemplate);
router.post("/:certificateId/share", shareByEmail);
router.get("/:certificateId", getCertificateById);
router.delete("/:certificateId", deleteCertificate);

export default router;
