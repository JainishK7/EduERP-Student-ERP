import { Router } from 'express';
import { adminDashboard, studentDashboard, professorDashboard } from '../controllers/dashboard.controller';
import { protect }     from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';

const router = Router();

router.use(protect);

router.get('/admin',     requireRole('admin'),               adminDashboard);
router.get('/professor', requireRole('professor'),           professorDashboard);
router.get('/student',   requireRole('student'),             studentDashboard);

export default router;
