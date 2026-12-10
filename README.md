# HEMPIRES — RUN & GO | MASTER STUDIO

## What is included
- Existing Shopee Malaysia catalogue, product management, affiliate redirect and daily/lifetime click tracking retained.
- Owner-only Admin and Master Studio pages protected by the Worker session cookie.
- Live theme publishing through `/api/admin/theme` into D1 `site_settings`.
- Public theme delivery through `/api/theme` and automatic application on the homepage.
- Master Studio controls for homepage copy, navigation labels, footer copy, colour palette, typography, heading/body sizes, section spacing, content width, card/button radius, borders, image URLs and custom CSS.
- Section visibility, ordering, adding/removing custom content sections, desktop/mobile responsive preview via the actual homepage iframe.
- Local draft save, JSON export/import, undo/redo and up to 30 published theme versions with restore.
- Image assets are URL-based as requested; no R2 binding or upload service is required.
- Budget bands: RM1–RM50, RM51–RM100, above RM100.
- Public footer contains Discover, About and Privacy only.

## Important deployment note
This package is prepared for the existing Cloudflare Worker + D1 + Assets project. It does not itself deploy to Cloudflare. The currently live Worker version must be replaced with `worker/index.js` from this package, and the new D1 migration must be applied once.

## Deploy tonight
1. Replace the matching files in the GitHub repository with the contents of this package. Keep the folder paths intact.
2. In Cloudflare D1, apply the new migration: `npx wrangler d1 migrations apply hempires-db --remote`.
3. Confirm the `ADMIN_TOKEN` secret already exists. Do not paste it into any frontend file or GitHub.
4. Commit/push the changes to the connected GitHub repository, or run `npx wrangler deploy` from this project if deploying with Wrangler.
5. Open the website, then visit `/builder.html`. Sign in using the existing owner access token when prompted.
6. Make a small test change and click **Publish live**. Open the homepage in a new tab to confirm it appears.
7. Open `/admin.html` to confirm product management still loads. Test one existing product and its affiliate link before making further changes.

## Database migration
`migrations/0004_theme_versions.sql` creates the version-history table. Existing product tables and click counts are not dropped or modified.

## Notes
- The Studio saves drafts in the current browser only. Published themes and version history are stored in D1 and shared across visitors/devices.
- Custom CSS is owner-controlled and capped at 15,000 characters in the Studio.
- The homepage remains a catalogue only. It has no cart, checkout or payment processing.
- Shopee Affiliate API is not connected. Product listings and affiliate links remain manually managed.
