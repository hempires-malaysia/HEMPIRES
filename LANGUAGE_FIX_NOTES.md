# HEMPIRES V2.1.4 — Language Stability Fix

This release addresses a conflict between the theme renderer and the homepage language renderer.

- The selected language is re-read from `localStorage` whenever translations are applied.
- Translation setters are idempotent, preventing unnecessary DOM rewrites.
- A lightweight MutationObserver reapplies the selected language after theme rendering or dynamic DOM updates.
- Existing Explore translation code and D1 schema are unchanged.

No database migration is required.

Important: this is a code-level repair. It must still be deployed and verified in the live Cloudflare Worker. Custom content entered in Studio still needs both language fields populated to appear in both languages.
