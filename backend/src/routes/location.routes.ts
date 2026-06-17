import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import * as locationController from '../controllers/locationController';

const router = Router();

router.post('/', authMiddleware, locationController.createLocation);
router.post('/batch', authMiddleware, locationController.createBatchLocations);

export default router;
