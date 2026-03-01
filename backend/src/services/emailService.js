import nodemailer from "nodemailer";
import path from "path";
import { env } from "../config/env.js";

const isPlaceholder = (value = "") =>
  ["your-email@example.com", "your-email-password"].includes(String(value).trim().toLowerCase());

const transporter =
  env.smtpHost && env.smtpUser && env.smtpPass && !isPlaceholder(env.smtpUser) && !isPlaceholder(env.smtpPass)
    ? nodemailer.createTransport({
        host: env.smtpHost,
        port: Number(env.smtpPort || 587),
        secure: false,
        auth: { user: env.smtpUser, pass: env.smtpPass }
      })
    : null;

export const sendCertificateEmail = async ({ to, certificateId, pdfPath, verificationUrl }) => {
  if (!transporter || !to) return { skipped: true };
  const attachmentPath = pdfPath?.startsWith("/uploads/") ? path.resolve(`.${pdfPath}`) : pdfPath;

  await transporter.sendMail({
    from: env.emailFrom,
    to,
    subject: `Your certificate ${certificateId}`,
    html: `<p>Your digital certificate is attached.</p><p>Verification URL: <a href="${verificationUrl}">${verificationUrl}</a></p>`,
    attachments: [{ filename: `${certificateId}.pdf`, path: attachmentPath }]
  });
  return { skipped: false };
};

export const isEmailConfigured = () => Boolean(transporter);
