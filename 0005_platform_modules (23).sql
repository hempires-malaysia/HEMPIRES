ALTER TABLE products ADD COLUMN title_ms TEXT NOT NULL DEFAULT '';
ALTER TABLE products ADD COLUMN description_ms TEXT NOT NULL DEFAULT '';
ALTER TABLE products ADD COLUMN video_url TEXT NOT NULL DEFAULT '';
-- HEMPIRES V2 additive content modules. Existing catalogue and click history remain untouched.
CREATE TABLE IF NOT EXISTS destinations (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  state TEXT NOT NULL,
  title_en TEXT NOT NULL,
  title_ms TEXT NOT NULL DEFAULT '',
  summary_en TEXT NOT NULL DEFAULT '',
  summary_ms TEXT NOT NULL DEFAULT '',
  body_en TEXT NOT NULL DEFAULT '',
  body_ms TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  gallery_json TEXT NOT NULL DEFAULT '[]',
  video_url TEXT NOT NULL DEFAULT '',
  is_active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_destinations_state_active ON destinations(state,is_active,sort_order);
CREATE TABLE IF NOT EXISTS articles (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  state TEXT NOT NULL DEFAULT '',
  title_en TEXT NOT NULL,
  title_ms TEXT NOT NULL DEFAULT '',
  summary_en TEXT NOT NULL DEFAULT '',
  summary_ms TEXT NOT NULL DEFAULT '',
  body_en TEXT NOT NULL DEFAULT '',
  body_ms TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  is_active INTEGER NOT NULL DEFAULT 1,
  published_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_articles_state_active ON articles(state,is_active,published_at);
ALTER TABLE destinations ADD COLUMN related_product_ids_json TEXT NOT NULL DEFAULT '[]';
ALTER TABLE articles ADD COLUMN related_product_ids_json TEXT NOT NULL DEFAULT '[]';
CREATE TABLE IF NOT EXISTS travel_links (
  id TEXT PRIMARY KEY,
  destination_id TEXT DEFAULT '',
  label_en TEXT NOT NULL,
  label_ms TEXT NOT NULL DEFAULT '',
  partner TEXT NOT NULL DEFAULT '',
  link_type TEXT NOT NULL DEFAULT 'other',
  url TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(destination_id) REFERENCES destinations(id) ON DELETE SET NULL
);
CREATE TABLE IF NOT EXISTS seasonal_items (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'RAYA',
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  price REAL,
  affiliate_url TEXT NOT NULL DEFAULT '',
  is_active INTEGER NOT NULL DEFAULT 1,
  total_clicks INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE seasonal_items ADD COLUMN title_ms TEXT NOT NULL DEFAULT '';
ALTER TABLE seasonal_items ADD COLUMN description_ms TEXT NOT NULL DEFAULT '';
CREATE TABLE IF NOT EXISTS content_clicks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  content_type TEXT NOT NULL,
  content_id TEXT NOT NULL,
  click_date TEXT NOT NULL,
  clicks INTEGER NOT NULL DEFAULT 0,
  UNIQUE(content_type,content_id,click_date)
);
INSERT OR IGNORE INTO site_settings(setting_key,setting_value) VALUES
 ('features','{"seasonalEnabled":false,"seasonalTitle":"Seasonal","seasonalCampaign":"Raya Edition","seasonalTitleMs":"Musiman","seasonalCampaignMs":"Edisi Raya","seasonalStart":"","seasonalEnd":""}');

INSERT OR IGNORE INTO site_settings(setting_key,setting_value) VALUES ('explore_layout','{"sections":["hero","states","destinations","articles"],"hidden":[],"customSections":[]}');
