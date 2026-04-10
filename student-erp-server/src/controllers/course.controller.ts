import { Request, Response, NextFunction } from 'express';
import { Course } from '../models/Course.model';
import { sendSuccess, sendError, sendPaginated } from '../utils/response';

// ── GET /api/courses ──────────────────────────────────────────────────────────
export async function getCourses(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const page       = Math.max(1, parseInt(req.query.page  as string) || 1);
    const limit      = Math.max(1, parseInt(req.query.limit as string) || 20);
    const department = (req.query.department as string)?.trim() ?? '';
    const skip       = (page - 1) * limit;

    const filter = department ? { department } : {};

    const [data, total] = await Promise.all([
      Course.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }),
      Course.countDocuments(filter),
    ]);

    sendPaginated(res, data, total, page, limit);
  } catch (err) {
    next(err);
  }
}

// ── GET /api/courses/:id ──────────────────────────────────────────────────────
export async function getCourseById(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) { sendError(res, 'Course not found.', 404); return; }
    sendSuccess(res, course);
  } catch (err) {
    next(err);
  }
}

// ── POST /api/courses ─────────────────────────────────────────────────────────
export async function createCourse(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const course = await Course.create(req.body);
    sendSuccess(res, course, 'Course created successfully.', 201);
  } catch (err) {
    next(err);
  }
}

// ── PUT /api/courses/:id ──────────────────────────────────────────────────────
export async function updateCourse(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true },
    );
    if (!course) { sendError(res, 'Course not found.', 404); return; }
    sendSuccess(res, course, 'Course updated successfully.');
  } catch (err) {
    next(err);
  }
}

// ── DELETE /api/courses/:id ───────────────────────────────────────────────────
export async function deleteCourse(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) { sendError(res, 'Course not found.', 404); return; }
    sendSuccess(res, null, 'Course deleted successfully.');
  } catch (err) {
    next(err);
  }
}
