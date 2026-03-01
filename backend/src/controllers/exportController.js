import { Certificate } from "../models/Certificate.js";
import { VerificationLog } from "../models/VerificationLog.js";
import { certificatesToCSV, verificationLogsToCSV } from "../services/csvService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const exportCertificates = asyncHandler(async (req, res) => {
  const certs = await Certificate.find().sort({ createdAt: -1 }).lean();
  const csv = certificatesToCSV(certs);
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", `attachment; filename=certificates-${Date.now()}.csv`);
  res.send(csv);
});

export const exportVerificationLogs = asyncHandler(async (req, res) => {
  const logs = await VerificationLog.find().sort({ verifiedAt: -1 }).lean();
  const csv = verificationLogsToCSV(logs);
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", `attachment; filename=verification-logs-${Date.now()}.csv`);
  res.send(csv);
});

