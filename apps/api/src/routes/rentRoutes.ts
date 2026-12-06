import { Router } from 'express';
import { generateRentSchedules, payRent, getMyRentHistory } from '../controllers/rentController';
import { authenticate } from '../middlewares/authMiddleware';

const router = Router();

router.post('/:leaseId/generate', authenticate, generateRentSchedules);
router.post('/:rentScheduleId/pay', authenticate, payRent);
router.get('/my-history', authenticate, getMyRentHistory);

export default router;