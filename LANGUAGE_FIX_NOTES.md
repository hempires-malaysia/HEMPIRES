# HEMPIRES V2.1.3 — Bilingual Consistency Fix

This release corrects language selectors and improves bilingual rendering across the homepage, product catalogue, Explore and Seasonal pages.

## Changes
- Corrected homepage discovery selectors to use the actual `#discover` section ID (the old translation/theme selectors incorrectly targeted `#discovery`).
- Ensured homepage translations re-apply after the published theme is rendered, and after language changes.
- Added translations for additional homepage labels and search result group headings.
- Improved BM labels for product categories, subcategories, empty product results and catalogue controls.
- Improved BM/EN labels and empty/error states on Explore, including destination/article cards and detail pages.
- Reworked Seasonal page language rendering so static copy, navigation, campaign messages, item CTA and loading/error messages follow the selected language.
- Synced root frontend files with `public/`, which is the static asset directory served by the Worker.

## Database
No database migration is required for this release. Do not run SQL migrations as part of this deployment.

## Important content note
The interface can switch language, but it cannot automatically translate owner-entered product, destination, article or campaign content. For fully bilingual records, fill both the English and Bahasa Melayu fields in Master Studio. Where an English-only record exists, the current content fallback may still display its English title/description while BM is selected.

## Verification performed
- JavaScript syntax checks (`node --check`) passed for `app.js`, `platform.js`, `theme.js`, `explore.js`, and `seasonal.js`.
- Frontend root/public copies were synchronized.
- ZIP integrity checked after packaging.
- A live Cloudflare browser test has not been performed; verify BM and EN on production after deployment.
