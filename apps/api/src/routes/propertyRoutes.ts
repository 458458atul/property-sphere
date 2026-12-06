import { Router } from 'express';
import { createProperty, getProperties, addUnit } from '../controllers/propertyController';
import { authenticate } from '../middlewares/authMiddleware';

const router = Router();

// Sirf logged-in users hi property add kar sakte hain
router.post('/', authenticate, createProperty);
router.get('/', getProperties);
router.post('/:propertyId/units', authenticate, addUnit);

export default router;