import { query } from '../config/database';
import jwt from 'jsonwebtoken';
import { config } from '../config/env';
import { generateDeviceId } from '../utils/deviceId';

export async function registerDevice(
  deviceModel: string,
  osVersion: string,
  appVersion: string,
  androidId?: string
) {
  // Check if device already exists using Android ID
  if (androidId) {
    const existing = await query(
      `SELECT id, device_id, auth_token FROM riders WHERE android_id = $1`,
      [androidId]
    );

    if (existing.rows.length > 0) {
      const rider = existing.rows[0];
      
      // Update device info
      await query(
        `UPDATE riders SET device_model = $1, os_version = $2, app_version = $3, last_seen = NOW() 
         WHERE id = $4`,
        [deviceModel, osVersion, appVersion, rider.id]
      );

      // Return existing credentials
      return {
        deviceId: rider.device_id,
        authToken: rider.auth_token,
        isReturning: true
      };
    }
  }

  // New device registration
  const deviceId = generateDeviceId();
  
  const result = await query(
    `INSERT INTO riders (device_id, device_model, os_version, app_version, android_id, last_seen)
     VALUES ($1, $2, $3, $4, $5, NOW())
     RETURNING id, device_id`,
    [deviceId, deviceModel, osVersion, appVersion, androidId]
  );

  const rider = result.rows[0];
  const token = jwt.sign(
    { riderId: rider.id, deviceId: rider.device_id },
    config.jwtSecret,
    { expiresIn: '365d' }
  );

  await query(
    'UPDATE riders SET auth_token = $1 WHERE id = $2',
    [token, rider.id]
  );

  return {
    deviceId: rider.device_id,
    authToken: token,
    isReturning: false
  };
}

export async function verifyToken(token: string) {
  try {
    const decoded = jwt.verify(token, config.jwtSecret) as {
      riderId: number;
      deviceId: string;
    };

    const result = await query(
      'SELECT id, device_id FROM riders WHERE id = $1',
      [decoded.riderId]
    );

    if (result.rows.length === 0) {
      return null;
    }

    return {
      valid: true,
      riderId: decoded.riderId,
      deviceId: decoded.deviceId,
    };
  } catch (error) {
    return null;
  }
}
