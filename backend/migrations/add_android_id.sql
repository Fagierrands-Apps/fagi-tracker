ALTER TABLE riders ADD COLUMN IF NOT EXISTS android_id VARCHAR(255) UNIQUE;
CREATE INDEX IF NOT EXISTS idx_riders_android_id ON riders(android_id);
