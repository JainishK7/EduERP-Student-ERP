import { Request, Response, NextFunction } from 'express';
import { Student } from '../models/Student.model';
import { sendSuccess, sendError, sendPaginated } from '../utils/response';

// GET /api/students
export async function getStudents(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const page   = Math.max(1, parseInt(req.query.page  as string) || 1);
    const limit  = Math.max(1, parseInt(req.query.limit as string) || 20);
    const search = (req.query.search as string)?.trim() ?? '';
    const skip   = (page - 1) * limit;

    const filter = search
      ? { $text: { $search: search } }
      : {};

    const [data, total] = await Promise.all([
      Student.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }),
      Student.countDocuments(filter),
    ]);

    sendPaginated(res, data, total, page, limit);
  } catch (err) {
    next(err);
  }
}

// GET /api/students/:id
export async function getStudentById(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      sendError(res, 'Student not found.', 404);
      return;
    }
    sendSuccess(res, student);
  } catch (err) {
    next(err);
  }
}

// POST /api/students
export async function createStudent(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const student = await Student.create(req.body);
    sendSuccess(res, student, 'Student created successfully.', 201);
  } catch (err) {
    next(err);
  }
}

// PUT /api/students/:id
export async function updateStudent(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true },
    );
    if (!student) {
      sendError(res, 'Student not found.', 404);
      return;
    }
    sendSuccess(res, student, 'Student updated successfully.');
  } catch (err) {
    next(err);
  }
}

// DELETE /api/students/:id
export async function deleteStudent(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) {
      sendError(res, 'Student not found.', 404);
      return;
    }
    sendSuccess(res, null, 'Student removed successfully.');
  } catch (err) {
    next(err);
  }
}
