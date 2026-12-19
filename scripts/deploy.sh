# StitchSpy deployment helper (Bash) — LOCAL FILE ONLY, run manually.
# Never executed by CI. No secrets are read from files; ADMIN_API_KEY is set
# interactively via `wrangler secret put` (typed directly, never stored on disk).
#
# Usage:  bash scripts/deploy.sh
set -euo pipefail

cd "$(dirname "$0")/.."
echo "== StitchSpy Cloudflare deployment helper =="

# 1) Confirm wrangler auth
echo "--> Checking wrangler login..."
(cd worker && npx wrangler whoami) || {
  echo "Not logged in. Run:  npx wrangler login"
  exit 1
}

# 2) Verify placeholder IDs were replaced before touching --remote resources
for f in worker/wrangler.toml; do
  if grep -q "<YOUR_D1_DATABASE_ID>\|<YOUR_KV_NAMESPACE_ID>" "$f"; then
    echo "ERROR: placeholder IDs still present in $f."
    echo "Create resources first:"
    echo "  cd worker && npx wrangler d1 create stitchspy-db && npx wrangler kv namespace create STITCHSPY_KV && npx wrangler r2 bucket create stitchspy-media"
    echo "Then paste the printed ids into worker/wrangler.toml."
    exit 1
  fi
done

# 3) Apply schema + seed remotely (idempotent)
echo "--> Applying schema.sql and seed.sql (remote D1)..."
(cd worker && npx wrangler d1 execute stitchspy-db --remote --file=./schema.sql)
(cd worker && npx wrangler d1 execute stitchspy-db --remote --file=./seed.sql)

# 4) Admin secret (prompted securely; never stored in any file)
echo "--> Setting ADMIN_API_KEY secret (interactive prompt)..."
(cd worker && npx wrangler secret put ADMIN_API_KEY)

# 5) Build frontend and deploy worker + pages
echo "--> Building frontend..."
npm install
npm run build

echo "--> Deploying Worker..."
(cd worker && npx wrangler deploy)

echo "--> Deploying Pages (dist/)..."
(cd worker && npx wrangler pages deploy ../dist --project-name stitchspy)

# 6) Smoke check
echo "--> Smoke check /api/health ..."
curl -fsS "https://stitchspy-api.$(cd worker && npx wrangler whoami 2>/dev/null | grep -oE '[a-z0-9-]+\.workers\.dev' | head -1 || echo '<your-subdomain>.workers.dev')/api/health" \
  || echo "Manually verify: open your workers.dev URL + /api/health and confirm the app header pill shows 'Live Synced'."

echo "== Done =="
