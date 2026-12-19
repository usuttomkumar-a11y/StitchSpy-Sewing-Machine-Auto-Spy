# Sewing Machine Auto Spy (StitchSpy)

বাংলা / English high-contrast dark-mode PWA built for garments factory floors — 100% free and open-access.

## Architecture (Monorepo)
- **Frontend (Cloudflare Pages):** Root Vite + React + TypeScript + Tailwind PWA (`src/`, `dist/`)
- **Backend API (Cloudflare Workers):** `worker/` using Hono + Zod + TypeScript
- **Database (D1):** `stitchspy-db` (binding: `DB`) — schema in `worker/schema.sql`, idempotent starter seed in `worker/seed.sql`
- **Media Storage (R2):** `stitchspy-media` (binding: `MEDIA`) — request photos & Lottie/WebM diagrams
- **Cache, Sessions & Rate Limiting (KV):** `STITCHSPY_KV` (binding: `KV`)
- **Daily Auto-Update Discovery (Cron):** `0 3 * * *` (writes new candidates strictly to `draft_updates` for manual Admin review)

> **Important Note:** All starter measurements and control board error codes in `worker/seed.sql` are flagged `verification_status = 'needs_manual_check'`. Always verify against official OEM service manuals before marking records `verified`.

## Local Development

### 1. Frontend
```bash
npm install
npm run dev
```
Visit `http://localhost:3000`. Copy `.env.example` to `.env.local` if you want to point at a custom Worker URL (`VITE_API_BASE_URL`).

### 2. Cloudflare Worker API (optional locally)
```bash
cd worker
npm install
cp .dev.vars.example .dev.vars   # set a local ADMIN_API_KEY
npm run db:schema:local
npm run db:seed:local
npm run dev
```

### 3. Tests & Verification
```bash
# Frontend unit tests, typecheck, and production PWA build
npm test
npm run lint
npm run build

# Worker typecheck, Vitest integration tests, and dry-run bundle check
npm --prefix worker run typecheck
npm --prefix worker test
npm --prefix worker run deploy:dry
```

## Cloudflare Deployment Commands (Run Locally)

### Bash / macOS / Linux
```bash
cd worker
npx wrangler login
npx wrangler d1 create stitchspy-db
npx wrangler r2 bucket create stitchspy-media
npx wrangler kv namespace create STITCHSPY_KV
# Paste the returned D1 database_id and KV id into worker/wrangler.toml
npx wrangler d1 execute stitchspy-db --remote --file=./schema.sql
npx wrangler d1 execute stitchspy-db --remote --file=./seed.sql
npx wrangler secret put ADMIN_API_KEY
npx wrangler deploy
# Copy the deployed Worker URL, then deploy frontend Pages:
cd ..
echo 'VITE_API_BASE_URL=https://stitchspy-api.<your-subdomain>.workers.dev' > .env.production
npm run build
npx wrangler pages project create stitchspy --production-branch=main
npx wrangler pages deploy dist --project-name=stitchspy
# Add the live Pages URL to ALLOWED_ORIGINS in worker/wrangler.toml and redeploy worker:
cd worker && npx wrangler deploy
```

### Windows PowerShell
```powershell
cd worker
npx wrangler login
npx wrangler d1 create stitchspy-db
npx wrangler r2 bucket create stitchspy-media
npx wrangler kv namespace create STITCHSPY_KV
# Paste the returned D1 database_id and KV id into worker/wrangler.toml
npx wrangler d1 execute stitchspy-db --remote --file=./schema.sql
npx wrangler d1 execute stitchspy-db --remote --file=./seed.sql
npx wrangler secret put ADMIN_API_KEY
npx wrangler deploy
cd ..
Set-Content -Path .env.production -Value "VITE_API_BASE_URL=https://stitchspy-api.<your-subdomain>.workers.dev"
npm run build
npx wrangler pages project create stitchspy --production-branch=main
npx wrangler pages deploy dist --project-name=stitchspy
cd worker; npx wrangler deploy
```

## Smoke Checks After Deploy
- `GET <WORKER_URL>/api/health` -> `200 OK`, `dbConnected: true`
- `GET <WORKER_URL>/api/updates/version` -> `200 OK`
- `GET <WORKER_URL>/api/bootstrap` -> `200 OK` (5 machines, 6 boards, 18 errors)
- `GET <WORKER_URL>/api/admin/overview` (no token) -> `401 Unauthorized`
- Confirm `<PAGES_URL>/sw.js` and `<PAGES_URL>/manifest.webmanifest` return `200 OK`
