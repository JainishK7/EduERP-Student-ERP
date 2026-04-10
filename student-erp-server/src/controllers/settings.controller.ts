import { Request, Response, NextFunction } from 'express';
import { Settings } from '../models/Settings.model';
import { sendSuccess, sendError } from '../utils/response';

// GET /api/settings — all settings (admin)
export async function getSettings(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const settings = await Settings.find().sort({ key: 1 });
    sendSuccess(res, settings);
  } catch (err) { next(err); }
}

// GET /api/settings/:key — single setting (all roles)
export async function getSettingByKey(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const setting = await Settings.findOne({ key: req.params.key });
    if (!setting) { sendError(res, 'Setting not found.', 404); return; }
    sendSuccess(res, setting);
  } catch (err) { next(err); }
}

// PUT /api/settings/:key — update a setting (admin only)
export async function updateSetting(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { value } = req.body as { value: number | string | boolean };
    const setting = await Settings.findOneAndUpdate(
      { key: req.params.key },
      { value, updatedBy: req.user!._id },
      { new: true, runValidators: true },
    );
    if (!setting) { sendError(res, 'Setting not found.', 404); return; }
    sendSuccess(res, setting, 'Setting updated successfully.');
  } catch (err) { next(err); }
}
