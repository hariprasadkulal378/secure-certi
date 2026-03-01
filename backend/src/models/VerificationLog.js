import mongoose from "mongoose";

const verificationLogSchema = new mongoose.Schema(
  {
    certificateId: { type: String, required: true, index: true },
    verifiedAt: { type: Date, default: Date.now },
    ipAddress: { type: String, default: "unknown" }
  },
  { timestamps: false }
);

export const VerificationLog = mongoose.model("VerificationLog", verificationLogSchema);

