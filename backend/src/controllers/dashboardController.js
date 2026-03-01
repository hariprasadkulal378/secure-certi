import { Certificate } from "../models/Certificate.js";
import { VerificationLog } from "../models/VerificationLog.js";
import { ActivityLog } from "../models/ActivityLog.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getDashboardStats = asyncHandler(async (req, res) => {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [totalCertificates, certificatesToday, verificationAttempts, recentActivity] = await Promise.all([
    Certificate.countDocuments(),
    Certificate.countDocuments({ createdAt: { $gte: startOfDay } }),
    VerificationLog.countDocuments(),
    ActivityLog.find().sort({ createdAt: -1 }).limit(10).populate("actor", "name role")
  ]);

  res.json({
    totalCertificates,
    certificatesToday,
    verificationAttempts,
    recentActivity
  });
});

