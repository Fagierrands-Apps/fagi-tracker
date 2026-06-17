-- Add stops table for tracking rider stops
CREATE TABLE IF NOT EXISTS stops (
  id SERIAL PRIMARY KEY,
  rider_id INTEGER NOT NULL REFERENCES riders(id) ON DELETE CASCADE,
  latitude DECIMAL(10, 7) NOT NULL,
  longitude DECIMAL(10, 7) NOT NULL,
  duration_minutes INTEGER NOT NULL,
  started_at TIMESTAMP NOT NULL,
  ended_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(rider_id, started_at)
);

CREATE INDEX idx_stops_rider_date ON stops(rider_id, started_at);
