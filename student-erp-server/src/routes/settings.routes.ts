import { Router } from 'express';
import { getSettings, getSettingByKey, updateSetting } from '../controllers/settings.controller';
import { protect }     from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';

const router = Router();

router.use(protect);

router.get('/',     requireRole('admin', 'professor'), getSettings);
router.get('/:key', getSettingByKey);            // all roles — students need threshold
router.put('/:key', requireRole('admin'), updateSetting);

export default router;
