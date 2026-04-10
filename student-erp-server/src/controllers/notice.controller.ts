import { Request, Response, NextFunction } from 'express';
import { Notice } from '../models/Notice.model';
import { sendSuccess, sendError, sendPaginated } from '../utils/response';

// ── GET /api/notices ──────────────────────────────────────────────────────────
export async function getNotices(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const page     = Math.max(1, parseInt(req.query.page     as string) || 1);
    const limit    = Math.max(1, parseInt(req.query.limit    as string) || 20);
    const priority = (req.query.priority as string)?.trim() ?? '';
    const type     = (req.query.type     as string)?.trim() ?? '';
    const skip     = (page - 1) * limit;

    const filter: Record<string, unknown> = {};
    if (priority) filter.priority = priority;
    if (type)     filter.type     = type;

    const [data, total] = await Promise.all([
      Notice.find(filter)
        .populate('createdBy', 'name email')
        .skip(skip).limit(limit)
        .sort({ createdAt: -1 }),
      Notice.countDocuments(filter),
    ]);

    sendPaginated(res, data, total, page, limit);
  } catch (err) {
    next(err);
  }
}

// ── GET /api/notices/:id ──────────────────────────────────────────────────────
export async function getNoticeById(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const notice = await Notice.findById(req.params.id)
      .populate('createdBy', 'name email');
    if (!notice) { sendError(res, 'Notice not found.', 404); return; }
    sendSuccess(res, notice);
  } catch (err) {
    next(err);
  }
}

// ── POST /api/notices  (admin only) ──────────────────────────────────────────
export async function createNotice(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const notice    = await Notice.create({ ...req.body, createdBy: req.user!._id });
    const populated = await notice.populate('createdBy', 'name email');
    sendSuccess(res, populated, 'Notice posted successfully.', 201);
  } catch (err) {
    next(err);
  }
}

// ── DELETE /api/notices/:id  (admin only) ─────────────────────────────────────
export async function deleteNotice(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const notice = await Notice.findByIdAndDelete(req.params.id);
    if (!notice) { sendError(res, 'Notice not found.', 404); return; }
    sendSuccess(res, null, 'Notice deleted successfully.');
  } catch (err) {
    next(err);
  }
}
