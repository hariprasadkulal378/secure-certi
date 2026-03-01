import mongoose from "mongoose";

const certificateSchema = new mongoose.Schema(
  {
    certificateId: { type: String, required: true, unique: true, index: true },
    studentName: { type: String, required: true, trim: true },
    studentEmail: { type: String, trim: true },
    usn: { type: String, required: true, trim: true },
    course: { type: String, required: true, trim: true },
    eventName: { type: String, required: true, trim: true },
    certificateType: {
      type: String,
      required: true,
      enum: ["event-participation", "internship", "workshop", "achievement"]
    },
    templateUsed: { type: String, required: true },
    eventDate: { type: Date, required: true },
    issuedDate: { type: Date, default: Date.now },
    expiryDate: { type: Date },
    issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    signaturePath: { type: String },
    qrCodeURL: { type: String, required: true },
    pdfPath: { type: String, default: "" },
    status: { type: String, enum: ["valid"], default: "valid" }
  },
  { timestamps: { createdAt: true, updatedAt: true } }
);

export const Certificate = mongoose.model("Certificate", certificateSchema);
