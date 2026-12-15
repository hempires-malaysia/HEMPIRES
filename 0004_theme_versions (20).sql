CREATE TABLE IF NOT EXISTS theme_versions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  setting_value TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT 'Published theme',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_theme_versions_created_at ON theme_versions(created_at DESC);
