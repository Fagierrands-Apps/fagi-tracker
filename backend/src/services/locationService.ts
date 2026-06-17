import { query } from '../config/database';
import { calculateDistance } from '../utils/distance';
import { broadcastLocationUpdate } from './websocket.service';

// Detect if rider stopped for more than 10 minutes
async function detectStop(riderId: number, latitude: number, longitude: number, timestamp: string) {
  // Get last location
  const lastLoc = await query(
    `SELECT latitude, longitude, timestamp FROM locations 
     WHERE rider_id = $1 ORDER BY timestamp DESC LIMIT 1 OFFSET 1`,
    [riderId]
  );

  if (lastLoc.rows.length === 0) return;

  const prev = lastLoc.rows[0];
  const distance = calculateDistance(prev.latitude, prev.longitude, latitude, longitude);
  
  // If moved less than 50 meters
  if (distance < 0.05) {
    const timeDiff = new Date(timestamp).getTime() - new Date(prev.timestamp).getTime();
    const minutesStopped = timeDiff / (1000 * 60);
    
    // If stopped for more than 10 minutes, create a stop flag
    if (minutesStopped >= 10) {
      await query(
        `INSERT INTO stops (rider_id, latitude, longitude, duration_minutes, started_at, ended_at)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (rider_id, started_at) DO UPDATE SET ended_at = $6, duration_minutes = $4`,
        [riderId, latitude, longitude, Math.floor(minutesStopped), prev.timestamp, timestamp]
      );
    }
  }
}

export async function createLocation(
  riderId: number,
  deviceId: string,
  data: {
    latitude: number;
    longitude: number;
    accuracy?: number;
    speed?: number;
    batteryLevel: number;
    timestamp: string;
  }
) {
  // Filter out inaccurate GPS readings (accuracy > 20 meters)
  if (data.accuracy && data.accuracy > 20) {
    console.log(`Rejected location with accuracy: ${data.accuracy}m`);
    return null;
  }

  const result = await query(
    `INSERT INTO locations (rider_id, latitude, longitude, accuracy, speed, battery_level, timestamp)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [
      riderId,
      data.latitude,
      data.longitude,
      data.accuracy || null,
      data.speed || null,
      data.batteryLevel,
      data.timestamp,
    ]
  );

  await query('UPDATE riders SET last_seen = NOW() WHERE id = $1', [riderId]);

  // Detect stops
  await detectStop(riderId, data.latitude, data.longitude, data.timestamp);

  broadcastLocationUpdate({
    deviceId,
    latitude: data.latitude,
    longitude: data.longitude,
    timestamp: data.timestamp,
    batteryLevel: data.batteryLevel,
  });

  const date = new Date(data.timestamp).toISOString().split('T')[0];
  await updateRouteStats(riderId, date);

  return result.rows[0];
}

export async function createBatchLocations(
  riderId: number,
  deviceId: string,
  locations: Array<{
    latitude: number;
    longitude: number;
    accuracy?: number;
    speed?: number;
    batteryLevel: number;
    timestamp: string;
  }>
) {
  const sorted = locations.sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  // Filter out inaccurate locations
  const filtered = sorted.filter(loc => !loc.accuracy || loc.accuracy <= 20);

  for (const loc of filtered) {
    await query(
      `INSERT INTO locations (rider_id, latitude, longitude, accuracy, speed, battery_level, timestamp)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [riderId, loc.latitude, loc.longitude, loc.accuracy || null, loc.speed || null, loc.batteryLevel, loc.timestamp]
    );
  }

  if (filtered.length === 0) {
    return { count: 0 };
  }

  await query('UPDATE riders SET last_seen = NOW() WHERE id = $1', [riderId]);

  const lastLoc = filtered[filtered.length - 1];
  broadcastLocationUpdate({
    deviceId,
    latitude: lastLoc.latitude,
    longitude: lastLoc.longitude,
    timestamp: lastLoc.timestamp,
    batteryLevel: lastLoc.batteryLevel,
  });

  const dates = [...new Set(sorted.map((l) => l.timestamp.split('T')[0]))];
  for (const date of dates) {
    await updateRouteStats(riderId, date);
  }

  return { count: locations.length };
}

async function updateRouteStats(riderId: number, date: string) {
  const result = await query(
    `SELECT * FROM locations WHERE rider_id = $1 AND DATE(timestamp) = $2 ORDER BY timestamp`,
    [riderId, date]
  );

  const locations = result.rows;
  if (locations.length === 0) return;

  let totalDistance = 0;
  for (let i = 1; i < locations.length; i++) {
    const prev = locations[i - 1];
    const curr = locations[i];
    totalDistance += calculateDistance(prev.latitude, prev.longitude, curr.latitude, curr.longitude);
  }

  const startTime = locations[0].timestamp;
  const endTime = locations[locations.length - 1].timestamp;
  const duration = Math.floor((new Date(endTime).getTime() - new Date(startTime).getTime()) / 1000);

  await query(
    `INSERT INTO routes (rider_id, date, start_time, end_time, total_distance, total_duration)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (rider_id, date) DO UPDATE SET end_time = $4, total_distance = $5, total_duration = $6`,
    [riderId, date, startTime, endTime, totalDistance, duration]
  );
}

export async function getRiderLocations(riderId: number, date?: string, limit: number = 1000) {
  let sql = `SELECT * FROM locations WHERE rider_id = $1`;
  const params: any[] = [riderId];

  if (date) {
    sql += ` AND DATE(timestamp) = $2`;
    params.push(date);
  }

  sql += ` ORDER BY timestamp DESC LIMIT $${params.length + 1}`;
  params.push(limit);

  const result = await query(sql, params);
  return result.rows;
}

export async function getRiderRoute(riderId: number, date: string) {
  const routeResult = await query(`SELECT * FROM routes WHERE rider_id = $1 AND date = $2`, [riderId, date]);

  if (routeResult.rows.length === 0) return null;

  const route = routeResult.rows[0];

  const locationsResult = await query(
    `SELECT latitude, longitude, timestamp, speed, battery_level FROM locations WHERE rider_id = $1 AND DATE(timestamp) = $2 ORDER BY timestamp`,
    [riderId, date]
  );

  const stopsResult = await query(`SELECT * FROM stops WHERE route_id = $1 ORDER BY start_time`, [route.id]);

  return {
    date: route.date,
    startTime: route.start_time,
    endTime: route.end_time,
    totalDistance: parseFloat(route.total_distance),
    totalDuration: route.total_duration,
    stopCount: route.stop_count,
    path: locationsResult.rows,
    stops: stopsResult.rows,
  };
}

export async function getRiderStops(riderId: number, date: string) {
  const result = await query(
    `SELECT * FROM stops WHERE rider_id = $1 AND DATE(started_at) = $2 ORDER BY started_at`,
    [riderId, date]
  );
  return result.rows;
}

