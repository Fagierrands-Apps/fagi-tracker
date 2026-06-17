import { Request, Response } from 'express';
import { z } from 'zod';
import * as authService from '../services/authService';

const registerSchema = z.object({
  deviceModel: z.string(),
  osVersion: z.string(),
  appVersion: z.string(),
  androidId: z.string().optional(),
});

export async function register(req: Request, res: Response) {
  try {
    const data = registerSchema.parse(req.body);
    
    const result = await authService.registerDevice(
      data.deviceModel,
      data.osVersion,
      data.appVersion,
      data.androidId
    );

    res.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input', details: error.errors });
    }
    throw error;
  }
}

export async function verify(req: Request, res: Response) {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const result = await authService.verifyToken(token);

    if (!result) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    res.json(result);
  } catch (error) {
    throw error;
  }
}
