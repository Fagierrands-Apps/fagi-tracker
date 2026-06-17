import { Request, Response } from 'express';
import * as riderService from '../services/riderService';
import * as locationService from '../services/locationService';

export async function getAllRiders(req: Request, res: Response) {
  try {
    const active = req.query.active !== 'false';
    const limit = parseInt(req.query.limit as string) || 100;

    const riders = await riderService.getAllRiders(active, limit);
    res.json({ riders });
  } catch (error) {
    throw error;
  }
}

export async function getRiderByDeviceId(req: Request, res: Response) {
  try {
    const { deviceId } = req.params;

    const rider = await riderService.getRiderByDeviceId(deviceId);

    if (!rider) {
      return res.status(404).json({ error: 'Rider not found' });
    }

    res.json(rider);
  } catch (error) {
    throw error;
  }
}

export async function getRiderLocations(req: Request, res: Response) {
  try {
    const { deviceId } = req.params;
    const date = req.query.date as string | undefined;
    const limit = parseInt(req.query.limit as string) || 1000;

    const rider = await riderService.getRiderByDeviceId(deviceId);
    if (!rider) {
      return res.status(404).json({ error: 'Rider not found' });
    }

    const locations = await locationService.getRiderLocations(rider.id, date, limit);
    res.json({ locations });
  } catch (error) {
    throw error;
  }
}

export async function getRiderRoute(req: Request, res: Response) {
  try {
    const { deviceId } = req.params;
    const date = req.query.date as string || new Date().toISOString().split('T')[0];

    const rider = await riderService.getRiderByDeviceId(deviceId);
    if (!rider) {
      return res.status(404).json({ error: 'Rider not found' });
    }

    const locations = await locationService.getRiderLocations(rider.id, date, 10000);
    const stops = await locationService.getRiderStops(rider.id, date);

    res.json({ 
      rider: { deviceId: rider.deviceId, deviceModel: rider.deviceModel },
      date,
      locations,
      stops
    });
  } catch (error) {
    throw error;
  }
}

export async function getOverviewStats(req: Request, res: Response) {
  try {
    const stats = await riderService.getOverviewStats();
    res.json(stats);
  } catch (error) {
    throw error;
  }
}
