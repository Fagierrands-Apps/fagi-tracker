import { pool } from '../config/database';

async function setupDatabase() {
  try {
    console.log('🔧 Setting up database...');

    // Create indexes for better performance
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_locations_rider_timestamp 
      ON locations(rider_id, timestamp DESC);
    `);

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_routes_rider_date 
      ON routes(rider_id, date);
    `);

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_stops_route 
      ON stops(route_id);
    `);

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_riders_device_id 
      ON riders(device_id);
    `);

    console.log('✅ Database indexes created');
    console.log('✅ Database setup complete');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Database setup failed:', error);
    process.exit(1);
  }
}

setupDatabase();
