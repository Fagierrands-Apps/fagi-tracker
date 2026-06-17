import { Router } from 'express';
import * as riderController from '../controllers/riderController';

const router = Router();

router.get('/', riderController.getAllRiders);
router.get('/stats/overview', riderController.getOverviewStats);
router.get('/:deviceId', riderController.getRiderByDeviceId);
router.get('/:deviceId/locations', riderController.getRiderLocations);
router.get('/:deviceId/route', riderController.getRiderRoute);

export default router;
