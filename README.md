# HEMPIRES — RUN & GO (Shopee Malaysia Edition)

## Approved direction
- SPORT, TRAVEL, GADGETS; cream/orange/charcoal palette.
- Shopee Malaysia phase 1, MYR prices.
- Budget flow: Under RM100, RM100–RM250, Above RM250.
- Budget → category → subcategory → products.
- No cart, checkout, payment handling, ratings or reviews.

## Included
- Responsive homepage and product discovery flow.
- Sort: Most Clicked Today, Most Clicked Overall, price low/high, new arrivals.
- Product-level daily and lifetime click tracking through `/go/:productId`.
- Daily counts use Asia/Kuala_Lumpur date. Lifetime and daily history are stored in D1.
- Product image gallery viewer with zoom, pan, thumbnails and touch pinch.
- Existing Admin and Wix-inspired Studio prototype pages retained.
- Cloudflare Worker, D1 schema and migration.

## Honest implementation status
This is a starter build, not a deployed or production-complete website.
- Demo products and prices are illustrative; no demo item has an affiliate destination.
- No Shopee Affiliate API is connected or assumed approved. Until API access is granted, products and affiliate links must be entered manually and verified.
- Prices and availability do not auto-refresh yet.
- Design Studio currently saves theme settings locally in the browser; it does not yet publish settings globally through D1. R2 media upload is not yet connected.
- Admin API uses `ADMIN_TOKEN`; set it as a Cloudflare Worker secret, never in frontend code.
- Add rate limiting/bot filtering before launch. Click counts are raw clicks and may include repeat clicks; they are not unique people or sales.
- Set the real canonical URL, sitemap and robots sitemap URL after choosing a domain. Current URL uses `hempires.example` placeholder.

## Cloudflare setup
1. Create a Cloudflare account and D1 database `hempires-db`.
2. Put the real D1 ID into `wrangler.toml`.
3. Run `npx wrangler d1 migrations apply hempires-db --remote`.
4. Set `npx wrangler secret put ADMIN_TOKEN`.
5. Deploy with `npx wrangler deploy`.
6. Create Pages project using `public/` as output directory (no build command).
7. Configure same-origin routing for `/api/*` and `/go/*` to the Worker, or adapt API_BASE and outbound route for a separate API hostname.
8. Set exact CORS origin and redeploy. Keep credentials out of the frontend.
9. Replace demo items with real curated Shopee MY products, verified MYR prices and valid affiliate links.
10. Submit sitemap in Google Search Console after the real domain is active.

## Affiliate click tracking
Each outbound product click increments that product's lifetime counter and its daily counter for the Malaysia date, then redirects to the stored affiliate URL. Daily ranking changes at midnight Malaysia time. The same product has independent counters. A click is not a person, purchase or commission.

## Marketplace integration
Use official Shopee Affiliate API access only if/when the account is approved. Do not scrape marketplace pages. Until then, curate products and links manually.
