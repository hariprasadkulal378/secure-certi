# Deployment Guide (Vercel + Render + MongoDB Atlas)

## 1. MongoDB Atlas
1. Create Atlas cluster.
2. Create DB user and whitelist Render IPs (or `0.0.0.0/0` with caution).
3. Copy connection URI.

## 2. Backend on Render
1. Create new `Web Service` from the repo.
2. Root directory: `backend`
3. Build command: `npm install`
4. Start command: `npm start`
5. Set environment variables:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `MONGO_URI=...`
   - `JWT_SECRET=...`
   - `JWT_EXPIRES_IN=1d`
   - `FRONTEND_URL=https://<vercel-domain>`
   - `BACKEND_URL=https://<render-domain>`
   - SMTP vars if email is enabled
6. Deploy and verify `GET /api/health`.

## 3. Frontend on Vercel
1. Import repo in Vercel.
2. Root directory: `frontend`
3. Build command: `npm run build`
4. Output directory: `dist`
5. Environment variables:
   - `VITE_API_URL=https://<render-domain>/api`
   - `VITE_BACKEND_URL=https://<render-domain>`
6. Deploy.

## 4. Post-Deploy Checklist
1. Create first super admin:
   - Run `npm run seed:admin` in backend environment.
2. Test admin login.
3. Generate sample certificate.
4. Verify via `/verify?certificateId=...`.
5. Revoke and verify revoked state.
6. Test CSV exports.
7. Test email delivery (if SMTP configured).

## 5. Production Hardening Recommendations
1. Move file storage (`uploads`) to S3/Cloudinary.
2. Add Redis-backed rate-limiting and cache.
3. Add audit log retention policy.
4. Add CI pipeline (lint/test/build).
5. Add monitoring/alerting (Render logs + uptime checks).

