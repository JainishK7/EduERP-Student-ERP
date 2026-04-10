import { Router } from 'express';
import { getAllFees, getFeeStats, getMyFees, getFeesByStudent, createFee, updateFee, deleteFee } from '../controllers/fee.controller';
import { protect }     from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { validate }    from '../middleware/validate.middleware';
import { createFeeValidator, updateFeeValidator } from '../validators/fee.validators';

const router = Router();
router.use(protect);

// Student: own fees
router.get('/my',   requireRole('student'), getMyFees);

// Admin + Professor: stats and per-student fees
router.get('/stats',           requireRole('admin', 'professor'), getFeeStats);
router.get('/student/:studentId', requireRole('admin', 'professor'), getFeesByStudent);

// Admin: full CRUD
router.get('/',    requireRole('admin', 'professor'), getAllFees);
router.post('/',   requireRole('admin'), createFeeValidator, validate, createFee);
router.put('/:id', requireRole('admin'), updateFeeValidator, validate, updateFee);
router.delete('/:id', requireRole('admin'), deleteFee);

export default router;
