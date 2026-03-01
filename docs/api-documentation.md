# API Documentation

Base URL: `/api`

## Auth

## `POST /auth/login`
- Body:
```json
{ "email": "admin@example.com", "password": "password123" }
```
- Response:
```json
{ "token": "jwt", "user": { "id": "id", "name": "Admin", "email": "admin@example.com", "role": "admin" } }
```

## `GET /auth/me`
- Header: `Authorization: Bearer <token>`

## Dashboard

## `GET /dashboard/stats`
- Auth required (`admin` or `super-admin`)
- Returns total certificates, certificates issued today, verification attempts, recent activity.

## Certificates

## `GET /certificates`
- Query: `search`, `status`, `type`, `page`, `limit`

## `GET /certificates/:certificateId`
- Returns certificate details.

## `POST /certificates/preview`
- `multipart/form-data`
- Fields: student/event/certificate metadata + optional `signature` image.

## `POST /certificates`
- `multipart/form-data`
- Generates final certificate record and PDF.

## `POST /certificates/bulk-upload`
- `multipart/form-data`
- Field: `file` (CSV)
- CSV columns:
`studentName,studentEmail,usn,course,eventName,certificateType,templateUsed,eventDate,expiryDate`

## `POST /certificates/:certificateId/share`
- Sends certificate to the stored `studentEmail` for that certificate.

## `POST /certificates/bulk-email`
- Body:
```json
{ "certificateIds": ["CERT-XXXX", "CERT-YYYY"] }
```
- Sends each selected certificate PDF to its own stored student email.

## Verification (Public)

## `GET /verify/:certificateId`
- No auth required.
- Returns:
```json
{ "status": "valid|revoked|invalid", "certificate": { "...": "..." } }
```

## Exports

## `GET /exports/certificates`
- Auth required.
- Downloads certificate CSV.

## `GET /exports/verification-logs`
- Auth required.
- Downloads verification log CSV.
