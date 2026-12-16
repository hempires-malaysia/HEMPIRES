# HEMPIRES V2.1 — RUN & GO

## Platform structure
- SHOP: SPORT, TRAVEL and GADGETS product catalogue.
- EXPLORE: Malaysia travel discovery, organized by state (no district hierarchy).
- SEASONAL: optional campaign tab. Disabled by default; owner can enable/disable it and set campaign dates from Master Studio.
- One owner login and one HEMPIRES MASTER STUDIO with Shop Studio, Explore Studio and Seasonal management.
- Global search across products, destinations, travel guides, booking links and visible seasonal items.
- English/Bahasa Melayu fields for product, destination and article content.

## Included
- Existing product catalogue, affiliate redirect and product click counters retained.
- Additive D1 migration `0005_platform_modules.sql`; no existing products or click history are dropped.
- Shop Studio: add/edit/delete products, image URL, gallery URLs, optional muted autoplay product video URL, bilingual title/description, MYR price and Shopee affiliate URL.
- Explore Studio: add/edit/delete destinations, state, bilingual copy, image/gallery/video URLs, travel booking links, article manager and related product IDs that render tracked product recommendations on destination/article pages.
- Explore page layout manager: reorder and hide sections; drag-and-drop in the section list.
- Seasonal manager: enable/disable audience tab, campaign title, optional start/end dates, seasonal product manager and Shopee affiliate redirect.
- Master Studio: existing theme settings, custom sections, draft, publish and theme version history; section rows support drag-and-drop reordering.
- External media URLs are the primary method. Cloudflare R2 is optional and is not configured as an automatic backup in this version.
- Existing single-login Worker session is used by the Master Studio; Shop, Explore and Seasonal managers share the same login.

## Important limitations / manual integrations
- Travelpayouts is supported as a manually entered partner URL in Explore Studio. This package does not create a Travelpayouts account, approve a partner, generate partner links or connect a live booking API.
- Shopee affiliate URLs are entered manually. Shopee Affiliate API is not connected.
- Seasonal products redirect directly to the stored Shopee affiliate URL.
- External image/video URLs must be publicly accessible and permit embedding/hotlinking. R2 backup is optional future work.
- Product and travel link clicks are tracked through Worker redirects. Click counts are clicks, not unique visitors or confirmed sales.
- No cart, checkout, payment, customer account or in-site booking flow.
- Save Draft for the existing visual theme editor is browser-local. Publish Live saves the shared published theme in D1.
- Explore content is bilingual when both English and BM fields are filled; the site does not automatically translate missing content.

## Deployment overview
This is a Cloudflare Worker + D1 + Static Assets project.
- Worker entry: `worker/index.js`
- Public files: `public/`
- D1 migrations: `migrations/`
- Config: `wrangler.toml`

### Required database migration
Apply `migrations/0005_platform_modules.sql` once to the existing `hempires-db` database after migrations 0001–0004 have already been applied.

Using Wrangler CLI:
```bash
npx wrangler d1 migrations apply hempires-db --remote
```

Or use Cloudflare Dashboard → D1 → `hempires-db` → Console and run the SQL from `migrations/0005_platform_modules.sql` once. Do not run it twice because SQLite `ALTER TABLE ADD COLUMN` statements are not repeatable.

### Deploy
1. Keep the existing Cloudflare D1 database binding and `ADMIN_TOKEN` Worker secret.
2. Apply migration 0005 before deploying the new Worker code.
3. Replace the repository files with this package while preserving folder structure.
4. Commit/push to the GitHub repository connected to Cloudflare, or deploy with Wrangler.
5. Wait until Cloudflare reports the deployment is Ready.
6. Open the site and test SHOP, `/explore`, search and the seasonal-disabled state.
7. Open `/builder.html`, sign in once with the existing owner access token, then use Shop Studio, Explore Studio and Seasonal.
8. Add a test destination and article, test a booking URL, and test one product affiliate redirect.
9. Enable Seasonal only when a campaign is ready. It is disabled by default.

## Existing data safety
Migration 0005 only adds columns/tables/settings. It does not delete or rewrite existing product rows, product affiliate URLs, product total click counts or daily click history. Back up the D1 database before applying migrations as a normal deployment precaution.

## Release notes
- Version: HEMPIRES V2.1
- Main tabs: SHOP / EXPLORE / SEASONAL (Seasonal is optional and disabled by default).
- Explore navigation is by Malaysia state, not districts.


## HEMPIRES V2.1 maintenance note
For the existing production database, deploy application files only. Do not re-run `migrations/0005_platform_modules.sql`; the V2.0 platform schema was already applied to the existing D1 database. See `DEPLOYMENT_GUIDE.md`.


## V2.1 fixes
- Preserves the English and Bahasa Melayu Seasonal labels when saving settings.
- Supports editing existing Travel Booking Links by their record ID instead of creating a duplicate.
- Loads saved destination gallery URLs back into the Explore Studio editor.
- Shows a clear re-login flow when a Studio API request returns an expired/invalid session.
- Switches the homepage language without a full-page reload and refreshes product card text.
- Sets the configured same-origin Worker URL in `wrangler.toml`.
- No new D1 migration is required for the existing V2.0 database. Do not rerun migration 0005.

See `DEPLOYMENT_GUIDE.md` before uploading.


## Navigation routes (V2.1.2)
- `/shop` opens the product catalogue and scrolls to the product results.
- `/explore` opens Malaysia travel discovery.
- `/#discover` returns to the homepage Discover section.
No database migration is required for this navigation fix.


## V2.1.5 Budget Label Language Fix

Adds Malay translations for the three budget-card labels (UNDER, middle range, ABOVE). No database migration is required.


## V2.1.6 Explore click statistics
- Explore destination cards and travel-guide/article cards display `Clicks Today` and `Total Clicks` (BM labels when Bahasa Melayu is selected).
- Opening a destination or article detail page records one content view in the existing `content_clicks` D1 table. Reloading/reopening the detail page is counted again; these are raw views/clicks, not unique visitors.
- Explore list APIs return daily and lifetime counts; detail pages show the count including the current visit.
- Existing `/go/travel/:id` booking-link tracking is retained.
- No D1 migration is required. Existing data and product click tracking are preserved.


## HEMPIRES V2.6 — Approved Shop Landing Page Refresh
- Preserves the existing header, SHOP/EXPLORE navigation, budget selection and category selection.
- Updates SPORT, GADGETS and TRAVEL category imagery to matching 16:9 landscape crops.
- Keeps the Most Clicked Today sorting control and existing sort options.
- Removes the Shop featured hero heading, Clear Selection control, category filter pills and Explore More Finds button from the visible layout.
- Suppresses the empty-results message while keeping real product cards and sorting functional.
- Shows the HEMPIRES footer on the Shop page.
- No Worker, D1 schema, migration, affiliate redirect, or search implementation changes.
