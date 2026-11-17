import { Router } from 'express';
import { asyncHandler } from '../../core/utils/async-handler';
import { healthController } from './health.controller';

const router = Router();

router.get('/', healthController.getHealth);
router.get('/database', asyncHandler(healthController.getDatabaseHealth));
router.get('/application', healthController.getApplicationHealth);

export const healthRoutes = router;
