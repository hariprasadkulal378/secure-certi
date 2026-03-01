import { Certificate } from "../models/Certificate.js";
import { VerificationLog } from "../models/VerificationLog.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const verifyCertificate = asyncHandler(async (req, res) => {
  const certificateId = String(req.params.certificateId || "").trim();
  if (!certificateId) return res.status(400).json({ status: "invalid", message: "Certificate ID is required" });
  const cert = await Certificate.findOne({ certificateId }).populate("issuedBy", "name");

  await VerificationLog.create({
    certificateId,
    ipAddress: req.ip || req.headers["x-forwarded-for"] || "unknown"
  });

  if (!cert) return res.status(404).json({ status: "invalid", message: "Invalid Certificate" });

  if (cert.expiryDate) {
    const expiry = new Date(cert.expiryDate);
    expiry.setHours(23, 59, 59, 999);
    const issued = new Date(cert.issuedDate || cert.createdAt || Date.now());
    // Ignore malformed legacy records where expiry was saved before issue date.
    if (expiry >= issued && expiry < new Date()) {
      return res.json({ status: "expired", message: "Certificate expired", certificate: cert });
    }
  }

  return res.json({
    status: "valid",
    certificate: cert
  });
});
