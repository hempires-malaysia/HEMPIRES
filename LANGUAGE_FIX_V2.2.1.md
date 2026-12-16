# HEMPIRES V2.2.1 — Language Consistency Fix

- English (`en`) is the default language for first-time visitors.
- A valid saved Malay preference (`ms`) is preserved; language selection is not reset on refresh or navigation.
- Homepage budget-card labels are explicitly translated in both languages so the theme renderer cannot leave stale labels behind.
- Explore and Seasonal pages normalize the saved language consistently and default to English when no valid preference exists.
- No database schema or migration changes.

Deploy by replacing the repository contents with this release and allowing the Cloudflare Worker deployment to complete. Verify English on a clean browser profile, switch to BM, refresh, and navigate between Shop and Explore.

- Follow-up patch: explicitly updates all three budget-card labels and descriptions from the active language after theme updates, using direct card selection rather than positional CSS selectors.
