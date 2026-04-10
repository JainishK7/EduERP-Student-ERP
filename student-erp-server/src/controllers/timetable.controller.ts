import { Request, Response, NextFunction } from 'express';
import { Timetable } from '../models/Timetable.model';
import { Course }    from '../models/Course.model';
import { Student }   from '../models/Student.model';
import { Enrollment } from '../models/Enrollment.model';
import { sendSuccess, sendError } from '../utils/response';

// ── GET /api/timetable?semester=&department= ──────────────────────────────────
// Admin: all entries for a department/semester
// Professor: entries for their courses
// Student: entries for their enrolled courses
export async function getTimetable(
  req: Request, res: Response, next: NextFunction,
): Promise<void> {
  try {
    const { semester, department } = req.query as { semester?: string; department?: string };
    const role = req.user!.role;

    if (role === 'student') {
      // Find student → enrolled courses → timetable entries
      const student = await Student.findOne({ user: req.user!._id });
      if (!student) { sendSuccess(res, []); return; }

      const enrollments = await Enrollment.find({ student: student._id }).select('course');
      const courseIds   = enrollments.map(e => e.course);

      const filter: any = { course: { $in: courseIds } };
      if (semester) filter.semester = semester;

      const entries = await Timetable.find(filter)
        .populate('course', 'courseId name department faculty credits')
        .sort({ day: 1, startTime: 1 });

      sendSuccess(res, entries);
      return;
    }

    if (role === 'professor') {
      const courses = await Course.find({ faculty: req.user!.name }).select('_id');
      const courseIds = courses.map(c => c._id);

      const filter: any = { course: { $in: courseIds } };
      if (semester) filter.semester = semester;

      const entries = await Timetable.find(filter)
        .populate('course', 'courseId name department faculty credits')
        .sort({ day: 1, startTime: 1 });

      sendSuccess(res, entries);
      return;
    }

    // Admin: filter by department and/or semester
    let courseFilter: any = {};
    if (department) courseFilter.department = department;
    const courses = await Course.find(courseFilter).select('_id');
    const courseIds = courses.map(c => c._id);

    const filter: any = { course: { $in: courseIds } };
    if (semester) filter.semester = semester;

    const entries = await Timetable.find(filter)
      .populate('course', 'courseId name department faculty credits')
      .sort({ day: 1, startTime: 1 });

    sendSuccess(res, entries);
  } catch (err) { next(err); }
}

// ── POST /api/timetable ───────────────────────────────────────────────────────
export async function createTimetableEntry(
  req: Request, res: Response, next: NextFunction,
): Promise<void> {
  try {
    const entry = await Timetable.create(req.body);
    const populated = await entry.populate('course', 'courseId name department faculty');
    sendSuccess(res, populated, 'Timetable entry created.', 201);
  } catch (err: any) {
    if (err.code === 11000) {
      sendError(res, 'A timetable entry already exists for this course, day, time, and semester.', 409);
      return;
    }
    next(err);
  }
}

// ── PUT /api/timetable/:id ────────────────────────────────────────────────────
export async function updateTimetableEntry(
  req: Request, res: Response, next: NextFunction,
): Promise<void> {
  try {
    const entry = await Timetable.findByIdAndUpdate(
      req.params.id, req.body, { new: true, runValidators: true },
    ).populate('course', 'courseId name department faculty');
    if (!entry) { sendError(res, 'Timetable entry not found.', 404); return; }
    sendSuccess(res, entry, 'Timetable entry updated.');
  } catch (err: any) {
    if (err.code === 11000) {
      sendError(res, 'A timetable entry already exists for this course, day, time, and semester.', 409);
      return;
    }
    next(err);
  }
}

// ── DELETE /api/timetable/:id ─────────────────────────────────────────────────
export async function deleteTimetableEntry(
  req: Request, res: Response, next: NextFunction,
): Promise<void> {
  try {
    const entry = await Timetable.findByIdAndDelete(req.params.id);
    if (!entry) { sendError(res, 'Timetable entry not found.', 404); return; }
    sendSuccess(res, null, 'Timetable entry deleted.');
  } catch (err) { next(err); }
}
