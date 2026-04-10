import { Request, Response, NextFunction } from 'express';
import { Grade } from '../models/Grade.model';
import { sendSuccess, sendError, sendPaginated } from '../utils/response';

// ── GET /api/grades/all  (admin) ──────────────────────────────────────────────
export async function getAllGrades(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const page  = Math.max(1, parseInt(req.query.page  as string) || 1);
    const limit = Math.max(1, parseInt(req.query.limit as string) || 30);
    const skip  = (page - 1) * limit;

    const [data, total] = await Promise.all([
      Grade.find()
        .populate('student', 'studentId name email')
        .populate('course',  'courseId name')
        .skip(skip).limit(limit)
        .sort({ updatedAt: -1 }),
      Grade.countDocuments(),
    ]);

    sendPaginated(res, data, total, page, limit);
  } catch (err) {
    next(err);
  }
}

// ── GET /api/grades?courseId=  (admin) ────────────────────────────────────────
export async function getGradesByCourse(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { courseId } = req.query as { courseId: string };
    const grades = await Grade.find({ course: courseId })
      .populate('student', 'studentId name')
      .populate('course',  'courseId name')
      .sort({ updatedAt: -1 });
    sendSuccess(res, grades);
  } catch (err) {
    next(err);
  }
}

// ── GET /api/grades/student/:studentId ───────────────────────────────────────
export async function getStudentGrades(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const grades = await Grade.find({ student: req.params.studentId })
      .populate('student', 'studentId name')
      .populate('course',  'courseId name department credits')
      .sort({ updatedAt: -1 });
    sendSuccess(res, grades);
  } catch (err) {
    next(err);
  }
}

// ── PUT /api/grades/:id  (admin) ──────────────────────────────────────────────
export async function updateGrade(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const grade = await Grade.findByIdAndUpdate(
      req.params.id,
      { grade: req.body.grade },
      { new: true, runValidators: true },
    )
      .populate('student', 'studentId name')
      .populate('course',  'courseId name');

    if (!grade) { sendError(res, 'Grade record not found.', 404); return; }
    sendSuccess(res, grade, 'Grade updated successfully.');
  } catch (err) {
    next(err);
  }
}
