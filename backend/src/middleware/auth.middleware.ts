import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../services/authService';

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const result = await verifyToken(token);

    if (!result) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    (req as any).rider = result;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Authentication failed' });
  }
}
