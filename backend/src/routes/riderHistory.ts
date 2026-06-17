import { Router } from 'express';
import { pool } from '../config/database';

const router = Router();

router.get('/:deviceId/history', async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { date } = req.query;

    let query = `
      SELECT 
        l.latitude, 
        l.longitude, 
        l.timestamp,
        l.speed,
        l.battery_level
      FROM locations l
      JOIN riders r ON l.rider_id = r.id
      WHERE r.device_id = $1
    `;
    
    const params: any[] = [deviceId];

    if (date) {
      query += ` AND DATE(l.timestamp) = $2`;
      params.push(date);
    } else {
      query += ` AND DATE(l.timestamp) = CURRENT_DATE`;
    }

    query += ` ORDER BY l.timestamp ASC`;

    const result = await pool.query(query, params);

    res.json({
      deviceId,
      date: date || new Date().toISOString().split('T')[0],
      locations: result.rows
    });
  } catch (error) {
    console.error('Error fetching rider history:', error);
    res.status(500).json({ error: 'Failed to fetch rider history' });
  }
});

router.get('/:deviceId/dates', async (req, res) => {
  try {
    const { deviceId } = req.params;

    const result = await pool.query(
      `SELECT DISTINCT DATE(l.timestamp) as date 
       FROM locations l
       JOIN riders r ON l.rider_id = r.id
       WHERE r.device_id = $1 
       ORDER BY date DESC`,
      [deviceId]
    );

    res.json({
      deviceId,
      dates: result.rows.map((row: any) => row.date)
    });
  } catch (error) {
    console.error('Error fetching available dates:', error);
    res.status(500).json({ error: 'Failed to fetch available dates' });
  }
});

export default router;
