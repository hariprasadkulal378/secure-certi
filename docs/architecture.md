# Architecture Explanation

## High-Level Design

- `frontend` (React + Tailwind + Axios): Admin UI and public verification UI.
- `backend` (Node + Express): Authentication, certificate lifecycle, analytics, exports, verification.
- `MongoDB Atlas` (Mongoose): Users, certificates, verification logs, activity logs.
- `File layer` (local `uploads/` by default): signature images + generated PDFs.
- Optional SMTP integration for email delivery.

## Security Design

- JWT auth with role-based authorization middleware.
- Password hashing with bcrypt.
- `helmet` for secure headers.
- `express-rate-limit` to reduce abuse.
- `express-mongo-sanitize` to mitigate NoSQL injection vectors.
- Input validation on auth/certificate endpoints.
- Environment variable based secrets/config.

## Data Model

## User
- `name`, `email`, `password`, `role`, `createdAt`

## Certificate
- `certificateId` (unique)
- `studentName`, `studentEmail`, `usn`, `course`, `eventName`
- `certificateType`, `templateUsed`, `eventDate`, `issuedDate`, `expiryDate`
- `issuedBy`, `signaturePath`, `qrCodeURL`, `pdfPath`
- `status`, `revocationReason`, `createdAt`

## VerificationLog
- `certificateId`, `verifiedAt`, `ipAddress`

## ActivityLog
- `actor`, `action`, `metadata`, `createdAt`

## Request Flow

## Issue Certificate
1. Admin submits form (+ optional signature image).
2. Backend validates data and generates unique `certificateId`.
3. Backend creates verification URL and QR image.
4. Backend generates watermarked PDF with QR.
5. Certificate saved in MongoDB with metadata + file paths.
6. Optional email sent with PDF attachment.

## Verify Certificate (Public)
1. User enters/scans certificate ID.
2. Backend logs verification attempt (IP + timestamp).
3. Backend returns `valid`, `revoked`, or `invalid` response.
4. Frontend shows status badge and certificate metadata.

