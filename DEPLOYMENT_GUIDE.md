# HEMPIRES V2.0 — Quick Deployment Guide

## Before uploading
1. Download/keep a backup of your current GitHub repository and D1 database.
2. Keep your existing `ADMIN_TOKEN` secret in Cloudflare. Never put it in GitHub.
3. Confirm the existing D1 database name is `hempires-db`.

## One-time database step
Apply `migrations/0005_platform_modules.sql` to the existing D1 database once:
- Wrangler: `npx wrangler d1 migrations apply hempires-db --remote`
- Or Cloudflare Dashboard → D1 → hempires-db → Console, paste the SQL file and run it.

Do not run migration 0005 twice. It adds two columns to existing tables and creates new content tables.

## Upload and deploy
1. Replace the repository contents with the contents of this ZIP. Keep `public/`, `worker/`, `migrations/` and `wrangler.toml` paths intact.
2. Commit/push to GitHub.
3. Wait for Cloudflare deployment status **Ready**.
4. Visit the homepage and check SHOP and EXPLORE.
5. Visit `/builder.html`; enter the existing owner token once.
6. Use Shop Studio, Explore Studio and Seasonal from the same Master Studio.

## First checks
- Shop Studio: add/edit one product and verify its Shopee URL.
- Explore Studio: add one test destination, article and booking link.
- Search: try a product title, state name and destination.
- Seasonal: confirm it is OFF by default; enable it for a test, then turn it OFF again.
- Confirm old products and click counters still exist.

## Notes
- Travelpayouts URLs must be created in your approved partner account and pasted into Explore Studio manually.
- Images and videos are stored as external URLs. R2 is optional; automatic R2 backup is not included.
- Do not delete the old D1 database.
