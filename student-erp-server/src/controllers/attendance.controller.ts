import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { Attendance } from '../models/Attendance.model';
import { Student }    from '../models/Student.model';
import { Course }     from '../models/Course.model';
import { sendSuccess, sendError } from '../utils/response';

// POST /api/attendance
// Body: { courseId, date, records: [{ studentId, status }] }
export async function markAttendance(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { courseId, date, records } = req.body as {
      courseId: string;
      date:     string;
      records:  { studentId: string; status: 'Present' | 'Absent' | 'Late' }[];
    };

    // Upsert each record — update if exists, insert if not
    const ops = records.map((r) => ({
      updateOne: {
        filter: { student: r.studentId, course: courseId, date },
        update: { $set: { status: r.status } },
        upsert: true,
      },
    }));

    await Attendance.bulkWrite(ops);
    sendSuccess(res, null, `Attendance saved for ${records.length} students.`, 201);
  } catch (err) {
    next(err);
  }
}

// GET /api/attendance?courseId=&date=
export async function getAttendanceByCourse(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { courseId, date } = req.query as { courseId: string; date?: string };
    const filter: Record<string, unknown> = { course: courseId };
    if (date) filter.date = date;

    const records = await Attendance.find(filter)
      .populate('student', 'studentId name')
      .populate('course',  'courseId name')
      .sort({ date: -1 });

    sendSuccess(res, records);
  } catch (err) {
    next(err);
  }
}

// GET /api/attendance/student/:studentId
// Returns summary per course for one student
export async function getStudentAttendance(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { studentId } = req.params;

    const records = await Attendance.find({ student: studentId })
      .populate('course', 'courseId name');

    // Group by course
    const map = new Map<string, {
      courseId:   string;
      courseName: string;
      present: number;
      absent:  number;
      late:    number;
      total:   number;
    }>();

    for (const rec of records) {
      const course = rec.course as unknown as { _id: string; courseId: string; name: string };
      const key = course._id.toString();
      if (!map.has(key)) {
        map.set(key, {
          courseId:   course.courseId,
          courseName: course.name,
          present: 0, absent: 0, late: 0, total: 0,
        });
      }
      const entry = map.get(key)!;
      entry.total++;
      if (rec.status === 'Present') entry.present++;
      else if (rec.status === 'Absent') entry.absent++;
      else if (rec.status === 'Late')   entry.late++;
    }

    const summary = Array.from(map.values()).map((s) => ({
      ...s,
      percentage: s.total
        ? Math.round(((s.present + s.late * 0.5) / s.total) * 100)
        : 0,
    }));

    sendSuccess(res, summary);
  } catch (err) {
    next(err);
  }
}

// GET /api/attendance/summary
// Returns all students × all courses summary (admin)
export async function getAttendanceSummary(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const pipeline = [
      {
        $group: {
          _id:     { student: '$student', course: '$course' },
          present: { $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] } },
          absent:  { $sum: { $cond: [{ $eq: ['$status', 'Absent'] },  1, 0] } },
          late:    { $sum: { $cond: [{ $eq: ['$status', 'Late'] },    1, 0] } },
          total:   { $sum: 1 },
        },
      },
      {
        $lookup: {
          from:         'courses',
          localField:   '_id.course',
          foreignField: '_id',
          as:           'courseInfo',
        },
      },
      { $unwind: '$courseInfo' },
      {
        $lookup: {
          from:         'students',
          localField:   '_id.student',
          foreignField: '_id',
          as:           'studentInfo',
        },
      },
      { $unwind: '$studentInfo' },
      {
        $project: {
          _id:        0,
          studentId:  '$studentInfo.studentId',
          studentName:'$studentInfo.name',
          courseId:   '$courseInfo.courseId',
          courseName: '$courseInfo.name',
          present:    1,
          absent:     1,
          late:       1,
          total:      1,
          percentage: {
            $round: [
              {
                $multiply: [
                  { $divide: [{ $add: ['$present', { $multiply: ['$late', 0.5] }] }, '$total'] },
                  100,
                ],
              },
              0,
            ],
          },
        },
      },
      { $sort: { studentName: 1, courseId: 1 } },
    ];

    const summary = await Attendance.aggregate(pipeline);
    sendSuccess(res, summary);
  } catch (err) {
    next(err);
  }
}
