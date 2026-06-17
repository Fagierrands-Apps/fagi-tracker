import { Router } from 'express';
import { query } from '../config/database';

const router = Router();

router.get('/overview', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const totalRiders = await query('SELECT COUNT(*) as count FROM riders');
    const activeRiders = await query(
      `SELECT COUNT(*) as count FROM riders WHERE last_seen > NOW() - INTERVAL '1 hour'`
    );
    const distanceToday = await query(
      `SELECT COALESCE(SUM(total_distance), 0) as total FROM routes WHERE date = $1`,
      [today]
    );

    res.json({
      totalRiders: parseInt(totalRiders.rows[0].count),
      activeRiders: parseInt(activeRiders.rows[0].count),
      totalDistanceToday: parseFloat(distanceToday.rows[0].total),
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
