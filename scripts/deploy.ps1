# StitchSpy deployment helper (Windows PowerShell) — LOCAL FILE ONLY, run manually.
# Never executed by CI. No secrets are read from files; ADMIN_API_KEY is set
# interactively via `wrangler secret put` (typed directly, never stored on disk).
#
# Usage:  powershell -ExecutionPolicy Bypass -File scripts\deploy.ps1
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
Write-Host "== StitchSpy Cloudflare deployment helper =="

# 1) Confirm wrangler auth
Write-Host "--> Checking wrangler login..."
Push-Location worker
npx wrangler whoami
if ($LASTEXITCODE -ne 0) {
  Write-Host "Not logged in. Run:  npx wrangler login"
  Pop-Location
  exit 1
}
Pop-Location

# 2) Verify placeholder IDs were replaced
$wranglerToml = Get-Content "worker\wrangler.toml" -Raw
if ($wranglerToml -match "<YOUR_D1_DATABASE_ID>" -or $wranglerToml -match "<YOUR_KV_NAMESPACE_ID>") {
  Write-Host "ERROR: placeholder IDs still present in worker/wrangler.toml."
  Write-Host "Create resources first:"
  Write-Host "  cd worker; npx wrangler d1 create stitchspy-db; npx wrangler kv namespace create STITCHSPY_KV; npx wrangler r2 bucket create stitchspy-media"
  Write-Host "Then paste the printed ids into worker/wrangler.toml."
  exit 1
}

# 3) Apply schema + seed remotely (idempotent)
Write-Host "--> Applying schema.sql and seed.sql (remote D1)..."
Push-Location worker
npx wrangler d1 execute stitchspy-db --remote --file=./schema.sql
npx wrangler d1 execute stitchspy-db --remote --file=./seed.sql
Pop-Location

# 4) Admin secret (prompted securely; never stored in any file)
Write-Host "--> Setting ADMIN_API_KEY secret (interactive prompt)..."
Push-Location worker
npx wrangler secret put ADMIN_API_KEY
Pop-Location

# 5) Build frontend and deploy worker + pages
Write-Host "--> Building frontend..."
npm install
npm run build

Write-Host "--> Deploying Worker..."
Push-Location worker
npx wrangler deploy
Pop-Location

Write-Host "--> Deploying Pages (dist/)..."
Push-Location worker
npx wrangler pages deploy ..\dist --project-name stitchspy
Pop-Location

# 6) Smoke check (replace <your-subdomain> with your workers.dev subdomain)
Write-Host "--> Manually verify: open https://stitchspy-api.<your-subdomain>.workers.dev/api/health"
Write-Host "    and confirm the app header pill shows 'লাইভ সিঙ্কড / Live Synced'."
Write-Host "== Done =="
