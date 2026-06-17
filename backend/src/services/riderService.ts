import { query } from '../config/database';

export async function getAllRiders(activeOnly: boolean = false, limit: number = 100) {
  let sql;
  let params: any[];
  
  if (activeOnly) {
    sql = `
      SELECT 
        r.id, r.device_id, r.device_model, r.os_version, 
        r.is_active, r.last_seen, r.created_at,
        l.latitude, l.longitude, l.battery_level, l.timestamp as location_timestamp
      FROM riders r
      LEFT JOIN LATERAL (
        SELECT latitude, longitude, battery_level, timestamp
        FROM locations
        WHERE rider_id = r.id
        ORDER BY timestamp DESC
        LIMIT 1
      ) l ON true
      WHERE r.is_active = true
      ORDER BY r.last_seen DESC
      LIMIT $1
    `;
    params = [limit];
  } else {
    sql = `
      SELECT 
        r.id, r.device_id, r.device_model, r.os_version, 
        r.is_active, r.last_seen, r.created_at,
        l.latitude, l.longitude, l.battery_level, l.timestamp as location_timestamp
      FROM riders r
      LEFT JOIN LATERAL (
        SELECT latitude, longitude, battery_level, timestamp
        FROM locations
        WHERE rider_id = r.id
        ORDER BY timestamp DESC
        LIMIT 1
      ) l ON true
      ORDER BY r.last_seen DESC
      LIMIT $1
    `;
    params = [limit];
  }

  const result = await query(sql, params);
  
  return result.rows.map(row => ({
    id: row.id,
    deviceId: row.device_id,
    deviceModel: row.device_model,
    osVersion: row.os_version,
    isActive: row.is_active,
    lastSeen: row.last_seen,
    createdAt: row.created_at,
    currentLocation: row.latitude ? {
      latitude: parseFloat(row.latitude),
      longitude: parseFloat(row.longitude),
      batteryLevel: row.battery_level,
      timestamp: row.location_timestamp,
    } : null,
  }));
}

export async function getRiderByDeviceId(deviceId: string) {
  const result = await query(
    `SELECT 
      r.id, r.device_id, r.device_model, r.os_version, 
      r.is_active, r.last_seen, r.created_at,
      l.latitude, l.longitude, l.battery_level, l.timestamp as location_timestamp
    FROM riders r
    LEFT JOIN LATERAL (
      SELECT latitude, longitude, battery_level, timestamp
      FROM locations
      WHERE rider_id = r.id
      ORDER BY timestamp DESC
      LIMIT 1
    ) l ON true
    WHERE r.device_id = $1`,
    [deviceId]
  );

  if (result.rows.length === 0) {
    return null;
  }

  const row = result.rows[0];
  return {
    id: row.id,
    deviceId: row.device_id,
    deviceModel: row.device_model,
    osVersion: row.os_version,
    isActive: row.is_active,
    lastSeen: row.last_seen,
    createdAt: row.created_at,
    currentLocation: row.latitude ? {
      latitude: parseFloat(row.latitude),
      longitude: parseFloat(row.longitude),
      batteryLevel: row.battery_level,
      timestamp: row.location_timestamp,
    } : null,
  };
}

export async function getOverviewStats() {
  const totalRiders = await query('SELECT COUNT(*) as count FROM riders');
  
  // Count riders with location data in last 24 hours
  const activeRiders = await query(
    `SELECT COUNT(DISTINCT r.id) as count 
     FROM riders r
     INNER JOIN locations l ON l.rider_id = r.id
     WHERE l.timestamp > NOW() - INTERVAL '24 hours'`
  );

  const today = new Date().toISOString().split('T')[0];
  const todayDistance = await query(
    'SELECT COALESCE(SUM(total_distance), 0) as distance FROM routes WHERE date = $1',
    [today]
  );

  return {
    totalRiders: parseInt(totalRiders.rows[0].count),
    activeRiders: parseInt(activeRiders.rows[0].count),
    totalDistanceToday: parseFloat(todayDistance.rows[0].distance),
  };
}
