# HEMPIRES V2.1.6 — Deployment Guide

This package is a code update for the existing HEMPIRES V2.0 deployment.

## Important: keep the existing database

- Keep the existing Cloudflare D1 database `hempires-db`.
- Keep its current database ID in `wrangler.toml`.
- Keep the existing Cloudflare Worker secret `ADMIN_TOKEN`.
- Do **not** delete, recreate, or rename the database.
- Do **not** run `migrations/0005_platform_modules.sql` again. The V2.0 platform columns, tables and settings were already added manually to the existing database. Running the SQL again will fail on duplicate columns.
- The V2.1 code fixes in this package do not require a new D1 migration.

A Time Travel bookmark is useful for restore points, but it is not the same as a downloadable database export. If possible, create a D1 export before deployment as an additional precaution.

## Upload to GitHub

1. Keep a copy of the current GitHub repository ZIP as a code backup.
2. Download and extract `HEMPIRES_V2.1.6_COMPLETE.zip`.
3. Open the extracted `HEMPIRES-main` folder.
4. Upload the **contents inside** `HEMPIRES-main` to the root of the existing GitHub repository. Do not upload an extra enclosing `HEMPIRES-main` folder.
5. Preserve the folder structure, especially `public/`, `worker/`, and `migrations/`.
6. Commit the changes to the `main` branch.

## Cloudflare deployment

1. Open Cloudflare → Workers & Pages → the existing HEMPIRES Worker.
2. Confirm the deployment is connected to the same GitHub repository and `main` branch.
3. Wait for the deployment status to show **Ready**.
4. Do not change the D1 binding or `ADMIN_TOKEN` secret.

## First verification after deployment

Open these pages:

- Homepage: `https://hempires.hempiresmalaysia.workers.dev/`
- Shop: `https://hempires.hempiresmalaysia.workers.dev/shop`
- Explore: `https://hempires.hempiresmalaysia.workers.dev/explore`
- Master Studio: `https://hempires.hempiresmalaysia.workers.dev/builder.html`

In Master Studio, sign in using the existing owner access token. Test with a harmless existing record first; do not delete live products during the first test.

1. Shop Studio: load the existing product list; edit one test product and save.
2. Explore Studio: load destinations, articles and travel links. Edit a test travel link and confirm it updates rather than creating a duplicate.
3. Seasonal: save English and BM labels, reload the tab, and confirm both languages remain.
4. Explore layout: reorder or hide one section, save, and reload the public Explore page.
5. Language: switch EN/BM on the homepage and Explore page; confirm the selected language remains visible without a full page flash.
6. Affiliate tracking: use a test product/link and confirm the redirect opens the stored partner URL.
7. Confirm the existing product catalogue and click counts are still present.

If any test fails, stop and report the exact page, action and error message. Do not run SQL as a troubleshooting step unless we have checked the schema first.

## Current integration limits

- Shopee affiliate URLs are entered manually. The Shopee Affiliate API is not connected.
- Travelpayouts partner URLs are entered manually after the user's own partner account and approval are in place. This package does not create or approve partner accounts.
- Images and videos use publicly accessible URLs. Cloudflare R2 upload and automatic backup are not included.
- HEMPIRES is a discovery/catalogue platform; it does not take payment or complete bookings on the site.
- Click counts measure tracked redirects, not confirmed orders or commission.


## V2.1.6 Explore click counter check
- Open Explore and note the counts shown on a destination and a travel guide card.
- Open one card using `Explore more` / `Terokai lanjut`. Its detail page should show the updated `Clicks Today` and `Total Clicks` values.
- Return to the Explore list and refresh; the card should show the updated counts.
- Repeat for an article/guide to verify its counter is independent from destination counters.
- Counts are raw detail-page opens, so reopening or refreshing a detail page increments the counter again.
- This release uses the existing `content_clicks` table. Do not run any migration SQL.


## V2.5.1 deployment note
Upload the complete archive contents to the repository root and preserve the `public/` and `worker/` directories. Cloudflare serves site files from `./public`; the live homepage is `public/index.html`. The Worker entrypoint is `worker/index.js`. Do not upload only loose files. No D1 migration is required.
