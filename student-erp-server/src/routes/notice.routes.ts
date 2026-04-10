import { Router } from 'express';
import {
  getNotices,
  getNoticeById,
  createNotice,
  deleteNotice,
} from '../controllers/notice.controller';
import { protect }     from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { validate }    from '../middleware/validate.middleware';
import { createNoticeValidator } from '../validators/notice.validators';

const router = Router();

router.use(protect);

router
  .route('/')
  .get(getNotices)
  .post(requireRole('admin'), createNoticeValidator, validate, createNotice);

router
  .route('/:id')
  .get(getNoticeById)
  .delete(requireRole('admin'), deleteNotice);

export default router;
