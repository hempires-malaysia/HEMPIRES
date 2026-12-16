ALTER TABLE products ADD COLUMN total_clicks INTEGER NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS product_daily_clicks (
 product_id TEXT NOT NULL, click_date TEXT NOT NULL, clicks INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY(product_id,click_date), FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_product_daily_clicks_date ON product_daily_clicks(click_date,clicks DESC);
