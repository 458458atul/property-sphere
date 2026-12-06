import { Router } from 'express';
import { createRequest, getAllRequests, resolveRequest } from '../controllers/maintenanceController';
import { authenticate } from '../middlewares/authMiddleware';

const router = Router();

router.post('/', authenticate, createRequest);
router.get('/', authenticate, getAllRequests);
router.put('/:requestId/resolve', authenticate, resolveRequest);

export default router;