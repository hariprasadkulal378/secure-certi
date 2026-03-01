import fs from "fs";
import { parse } from "csv-parse/sync";
import { Certificate } from "../models/Certificate.js";
import { ActivityLog } from "../models/ActivityLog.js";
import { VerificationLog } from "../models/VerificationLog.js";
import { generateCertificateId } from "../utils/certificateId.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { env } from "../config/env.js";
import { generateQRCodeDataURL } from "../services/qrService.js";
import { generateCertificatePdf } from "../services/pdfService.js";
import { isEmailConfigured, sendCertificateEmail } from "../services/emailService.js";

const createCertificateRecord = async ({
  payload,
  issuerId,
  signaturePath
}) => {
  let certificateId;
  let exists = true;
  while (exists) {
    certificateId = generateCertificateId();
    // eslint-disable-next-line no-await-in-loop
    exists = await Certificate.exists({ certificateId });
  }

  const verificationUrl = `${env.frontendUrl}/verify?certificateId=${certificateId}`;
  const qrCodeURL = await generateQRCodeDataURL(verificationUrl);

  const cert = await Certificate.create({
    ...payload,
    certificateId,
    qrCodeURL,
    signaturePath,
    issuedBy: issuerId
  });

  const pdfPath = await generateCertificatePdf({ certificate: cert, qrDataUrl: qrCodeURL });
  cert.pdfPath = pdfPath;
  await cert.save();

  await ActivityLog.create({
    actor: issuerId,
    action: "CERTIFICATE_ISSUED",
    metadata: { certificateId: cert.certificateId, studentName: cert.studentName }
  });

  if (cert.studentEmail) {
    try {
      await sendCertificateEmail({
        to: cert.studentEmail,
        certificateId: cert.certificateId,
        pdfPath,
        verificationUrl
      });
    } catch (error) {
      await ActivityLog.create({
        actor: issuerId,
        action: "CERTIFICATE_EMAIL_FAILED",
        metadata: { certificateId: cert.certificateId, reason: error.message }
      });
    }
  }

  return cert;
};

export const createCertificate = asyncHandler(async (req, res) => {
  const signaturePath = req.file?.path || "";
  const cert = await createCertificateRecord({
    payload: req.body,
    issuerId: req.user._id,
    signaturePath
  });
  res.status(201).json(cert);
});

export const previewCertificate = asyncHandler(async (req, res) => {
  const tempId = "CERT-PREVIEW";
  const verificationUrl = `${env.frontendUrl}/verify?certificateId=${tempId}`;
  const qrCodeURL = await generateQRCodeDataURL(verificationUrl);
  const certLike = {
    ...req.body,
    certificateId: tempId,
    issuedDate: new Date(),
    status: "valid",
    signaturePath: req.file?.path || ""
  };
  const pdfPath = await generateCertificatePdf({ certificate: certLike, qrDataUrl: qrCodeURL });
  res.json({ previewPdfPath: pdfPath });
});

export const listCertificates = asyncHandler(async (req, res) => {
  const { search = "", status, type, date, page = 1, limit = 10 } = req.query;
  const normalizedSearch = String(search).trim();

  let dateFilter = {};
  if (date) {
    const start = new Date(date);
    if (!Number.isNaN(start.getTime())) {
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      dateFilter = { issuedDate: { $gte: start, $lt: end } };
    }
  }

  const query = {
    ...(status ? { status } : {}),
    ...(type ? { certificateType: type } : {}),
    ...dateFilter,
    ...(normalizedSearch
      ? {
          $or: [
            { certificateId: { $regex: normalizedSearch, $options: "i" } },
            { studentName: { $regex: normalizedSearch, $options: "i" } },
            { studentEmail: { $regex: normalizedSearch, $options: "i" } },
            { usn: { $regex: normalizedSearch, $options: "i" } },
            { course: { $regex: normalizedSearch, $options: "i" } },
            { eventName: { $regex: normalizedSearch, $options: "i" } }
          ]
        }
      : {})
  };

  const [data, total] = await Promise.all([
    Certificate.find(query)
      .populate("issuedBy", "name email")
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit)),
    Certificate.countDocuments(query)
  ]);

  res.json({ data, pagination: { page: Number(page), limit: Number(limit), total } });
});

export const deleteCertificate = asyncHandler(async (req, res) => {
  const { certificateId } = req.params;
  const cert = await Certificate.findOneAndDelete({ certificateId });
  if (!cert) return res.status(404).json({ message: "Certificate not found" });

  await VerificationLog.deleteMany({ certificateId });

  await ActivityLog.create({
    actor: req.user._id,
    action: "CERTIFICATE_DELETED",
    metadata: { certificateId, studentName: cert.studentName }
  });

  return res.json({ message: "Certificate deleted successfully" });
});

export const getCertificateById = asyncHandler(async (req, res) => {
  const cert = await Certificate.findOne({ certificateId: req.params.certificateId }).populate("issuedBy", "name email");
  if (!cert) return res.status(404).json({ message: "Certificate not found" });
  return res.json(cert);
});

export const bulkUploadCertificates = asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "CSV file is required" });
  const raw = fs.readFileSync(req.file.path, "utf-8");
  const rows = parse(raw, { columns: true, skip_empty_lines: true, trim: true });

  const created = [];
  for (const row of rows) {
    // eslint-disable-next-line no-await-in-loop
    const cert = await createCertificateRecord({
      payload: {
        studentName: row.studentName,
        studentEmail: row.studentEmail,
        usn: row.usn,
        course: row.course,
        eventName: row.eventName,
        certificateType: row.certificateType,
        templateUsed: row.templateUsed || row.certificateType,
        eventDate: row.eventDate,
        expiryDate: row.expiryDate || null
      },
      issuerId: req.user._id,
      signaturePath: ""
    });
    created.push(cert.certificateId);
  }
  res.status(201).json({ message: "Bulk upload completed", createdCount: created.length, certificateIds: created });
});

export const shareByEmail = asyncHandler(async (req, res) => {
  const { certificateId } = req.params;
  const selectedTemplate = String(req.query.template || req.body?.template || "").trim();
  const cert = await Certificate.findOne({ certificateId });
  if (!cert) return res.status(404).json({ message: "Certificate not found" });
  if (!cert.studentEmail) return res.status(400).json({ message: "No student email stored for this certificate" });
  if (!isEmailConfigured()) {
    return res.status(400).json({
      message: "SMTP is not configured. Set SMTP_USER/SMTP_PASS in backend/.env and restart backend."
    });
  }

  const templateToUse = selectedTemplate || cert.templateUsed;
  const pdfPath =
    templateToUse === cert.templateUsed
      ? cert.pdfPath
      : await generateCertificatePdf({
          certificate: { ...cert.toObject(), templateUsed: templateToUse },
          qrDataUrl: cert.qrCodeURL,
          fileNameOverride: `${cert.certificateId}-${templateToUse}.pdf`
        });

  const verificationUrl = `${env.frontendUrl}/verify?certificateId=${certificateId}`;
  const emailResult = await sendCertificateEmail({
    to: cert.studentEmail,
    certificateId: cert.certificateId,
    pdfPath,
    verificationUrl
  });
  if (emailResult?.skipped) {
    return res.status(400).json({
      message: "SMTP is not configured. Set SMTP_USER/SMTP_PASS in backend/.env and restart backend."
    });
  }

  return res.json({ message: `Certificate shared successfully to ${cert.studentEmail}` });
});

export const getCertificatePdfByTemplate = asyncHandler(async (req, res) => {
  const { certificateId } = req.params;
  const selectedTemplate = String(req.query.template || "").trim();
  const cert = await Certificate.findOne({ certificateId });
  if (!cert) return res.status(404).json({ message: "Certificate not found" });

  if (!selectedTemplate || selectedTemplate === cert.templateUsed) {
    return res.json({ pdfPath: cert.pdfPath, templateUsed: cert.templateUsed });
  }

  const pdfPath = await generateCertificatePdf({
    certificate: { ...cert.toObject(), templateUsed: selectedTemplate },
    qrDataUrl: cert.qrCodeURL,
    fileNameOverride: `${cert.certificateId}-${selectedTemplate}.pdf`
  });
  return res.json({ pdfPath, templateUsed: selectedTemplate });
});

export const sendBulkEmails = asyncHandler(async (req, res) => {
  const { certificateIds } = req.body;
  if (!isEmailConfigured()) {
    return res.status(400).json({
      message: "SMTP is not configured. Set SMTP_USER/SMTP_PASS in backend/.env and restart backend."
    });
  }
  const certs = await Certificate.find({ certificateId: { $in: certificateIds } });
  const tasks = certs.map(async (cert) => {
    if (!cert.studentEmail) {
      return { certificateId: cert.certificateId, status: "skipped", reason: "Missing student email" };
    }
    const verificationUrl = `${env.frontendUrl}/verify?certificateId=${cert.certificateId}`;
    const emailResult = await sendCertificateEmail({
      to: cert.studentEmail,
      certificateId: cert.certificateId,
      pdfPath: cert.pdfPath,
      verificationUrl
    });
    if (emailResult?.skipped) {
      return { certificateId: cert.certificateId, status: "failed", reason: "SMTP not configured" };
    }
    return { certificateId: cert.certificateId, status: "sent", email: cert.studentEmail };
  });

  const settled = await Promise.allSettled(tasks);
  const report = settled.map((item, index) =>
    item.status === "fulfilled"
      ? item.value
      : { certificateId: certs[index].certificateId, status: "failed", reason: item.reason?.message || "Unknown error" }
  );

  await ActivityLog.create({
    actor: req.user._id,
    action: "CERTIFICATE_BULK_EMAIL",
    metadata: { total: certs.length, report }
  });

  return res.json({ message: "Bulk email processing complete", report });
});
