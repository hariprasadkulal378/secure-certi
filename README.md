# Secure Digital Certificate Generation & Verification Platform

Production-ready full-stack web application for secure certificate issuance, management, and public verification.

## Monorepo Structure

```text
jingal/
  backend/
    src/
      config/
      controllers/
      middlewares/
      models/
      routes/
      scripts/
      services/
      validators/
    uploads/
    .env.example
    package.json
  frontend/
    src/
      api/
      components/
      context/
      pages/
    .env.example
    package.json
  docs/
    architecture.md
    api-documentation.md
    deployment-guide.md
    competition-prompt-template.md
  .gitignore
  README.md
```

## Features Implemented

- JWT authentication (`super-admin`, `admin`) with bcrypt password hashing.
- Role-protected admin APIs.
- Certificate generation with:
  - UUID-based secure certificate ID.
  - PDF generation (`pdfkit`).
  - Embedded QR code linking to public verification page.
  - Watermark, issuer details, timestamps.
  - Optional signature upload.
- Template categories:
  - Event Participation
  - Internship
  - Workshop
  - Achievement
- Public verification portal:
  - Verify by certificate ID or URL param (`/verify?certificateId=...`)
  - Status badges: `valid`, `revoked`, `invalid`
  - Certificate preview link
- Revocation system with reason capture.
- Dashboard analytics:
  - Total issued
  - Issued today
  - Verification attempts
  - Recent activity log
- Certificate search/filter.
- CSV exports:
  - Certificates
  - Verification history
- Email support:
  - Auto-email certificate on issuance (if SMTP + student email configured)
  - Share certificate via email endpoint
- Bulk certificate upload via CSV.
- Security:
  - `helmet`
  - `express-rate-limit`
  - input validation (`express-validator`)
  - mongo query sanitization
  - secure env-driven config

## Local Setup

## 1) Backend

```bash
cd backend
npm install
cp .env.example .env
npm run seed:admin
npm run dev
```

## 2) Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Frontend default: `http://localhost:5173`  
Backend default: `http://localhost:5000`

## Updated Navigation

- Public homepage: `http://localhost:5173/`
- Admin login: `http://localhost:5173/login`
- Public verification: `http://localhost:5173/verify`
- Admin panel (after login): `http://localhost:5173/admin`

## College Logo For Certificates

Place the uploaded logo at:

`backend/assets/college-logo.png`

The PDF generator will automatically include it in certificate headers.

## Key Routes

- Admin login: `POST /api/auth/login`
- Dashboard: `GET /api/dashboard/stats`
- Create certificate: `POST /api/certificates`
- Verify certificate (public): `GET /api/verify/:certificateId`
- Revoke certificate: `PATCH /api/certificates/:certificateId/revoke`
- Export CSV: `GET /api/exports/certificates`

## Deployment Targets

- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

Detailed deployment steps are in:
- [docs/deployment-guide.md](/c:/Users/HP/Desktop/jingal/docs/deployment-guide.md)
- [docs/api-documentation.md](/c:/Users/HP/Desktop/jingal/docs/api-documentation.md)
- [docs/architecture.md](/c:/Users/HP/Desktop/jingal/docs/architecture.md)
