import { Router } from 'express';
import { applyForUnit, approveApplication } from '../controllers/applicationController';
import { authenticate } from '../middlewares/authMiddleware';

const router = Router();

// Tenant apply karta hai
router.post('/:unitId/apply', authenticate, applyForUnit);

// Owner approve karta hai
router.post('/:applicationId/approve', authenticate, approveApplication);

export default router;