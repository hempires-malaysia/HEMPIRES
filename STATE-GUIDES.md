# Explore state guides

Edit the corresponding file in public/guides, for example negerisembilan.json.
Keep the name consistent with public/states.json. Media keys refer to WebP
files in the same folder. Keep source, author and licence details in credits.

Population uses the OpenDOSM state series for both sexes, all ages, all
ethnicities, in thousands multiplied by 1,000. The year is the reference
year. Area uses DOSM table 1.13, in square kilometres, rounded for display.

## Hotels

Add a record to hotels only after the partner supplies the listing and
its original HTTPS booking URL. Use a stable id unique within the state.

| Field | Value |
| --- | --- |
| id | Stable text identifier used by favourites |
| name, location | Public hotel name and town |
| image | Approved image URL or site path |
| affiliateUrl | Complete partner URL, preserving every parameter |
| rating, reviews | Partner rating and integer review count, or null |
| priceMYR | Current nightly starting rate, or null for a live rate check |

The first three appear in the preview. Additional listings are available
through See More. Prices are snapshots, not a live partner feed. Clear or
refresh stale rates. Do not enter private API keys.

## Travel stories

Public community stories match a comma-separated place component, for
example Seremban, Negeri Sembilan. Use the state or territory name in
the publication record. Pulau Pinang and Malacca are also recognised.

The stories array can additionally curate published content. Use title,
description, category, cover, published (ISO date) and url (HTTPS or
the existing /explore?story= path). The newest story is shown first.
Only link public content. Unpublished submissions must remain private.
