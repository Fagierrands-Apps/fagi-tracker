import { Request, Response } from 'express';
import * as locationService from '../services/locationService';

export async function createLocation(req: Request, res: Response) {
  try {
    const { riderId, deviceId } = (req as any).rider;
    const location = await locationService.createLocation(riderId, deviceId, req.body);
    
    if (!location) {
      return res.status(400).json({ error: 'Location rejected due to poor GPS accuracy' });
    }
    
    res.json({ success: true, location });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function createBatchLocations(req: Request, res: Response) {
  try {
    const { riderId, deviceId } = (req as any).rider;
    const { locations } = req.body;

    if (!Array.isArray(locations) || locations.length === 0) {
      return res.status(400).json({ error: 'locations array is required' });
    }

    const result = await locationService.createBatchLocations(riderId, deviceId, locations);
    res.json({ success: true, count: result.count });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
