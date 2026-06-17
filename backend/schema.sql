-- Riders table
CREATE TABLE IF NOT EXISTS riders (
  id SERIAL PRIMARY KEY,
  device_id VARCHAR(50) UNIQUE NOT NULL,
  device_model VARCHAR(100),
  os_version VARCHAR(50),
  app_version VARCHAR(20),
  auth_token TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  last_seen TIMESTAMP
);

-- Locations table
CREATE TABLE IF NOT EXISTS locations (
  id SERIAL PRIMARY KEY,
  rider_id INTEGER REFERENCES riders(id) ON DELETE CASCADE,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  accuracy DECIMAL(6, 2),
  speed DECIMAL(6, 2),
  battery_level INTEGER,
  is_moving BOOLEAN DEFAULT true,
  timestamp TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rider_timestamp ON locations(rider_id, timestamp);
CREATE INDEX IF NOT EXISTS idx_timestamp ON locations(timestamp);

-- Routes table
CREATE TABLE IF NOT EXISTS routes (
  id SERIAL PRIMARY KEY,
  rider_id INTEGER REFERENCES riders(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  start_time TIMESTAMP,
  end_time TIMESTAMP,
  total_distance DECIMAL(10, 2) DEFAULT 0,
  total_duration INTEGER DEFAULT 0,
  stop_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(rider_id, date)
);

-- Stops table
CREATE TABLE IF NOT EXISTS stops (
  id SERIAL PRIMARY KEY,
  route_id INTEGER REFERENCES routes(id) ON DELETE CASCADE,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  start_time TIMESTAMP,
  end_time TIMESTAMP,
  duration INTEGER,
  severity VARCHAR(20),
  created_at TIMESTAMP DEFAULT NOW()
);
