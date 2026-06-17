import { Request, Response } from 'express';
import { query } from '../config/database';

export async function clearAllData(req: Request, res: Response) {
  try {
    await query('TRUNCATE TABLE locations CASCADE');
    await query('TRUNCATE TABLE routes CASCADE');
    await query('TRUNCATE TABLE stops CASCADE');
    await query('DELETE FROM riders');
    
    res.json({ success: true, message: 'All data cleared successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
