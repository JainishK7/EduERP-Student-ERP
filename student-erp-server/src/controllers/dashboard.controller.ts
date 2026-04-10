import { Request, Response, NextFunction } from 'express';
import { Student }    from '../models/Student.model';
import { Course }     from '../models/Course.model';
import { Attendance } from '../models/Attendance.model';
import { Notice }     from '../models/Notice.model';
import { Grade }      from '../models/Grade.model';
import { Settings }   from '../models/Settings.model';
import { Enrollment } from '../models/Enrollment.model';
import { sendSuccess } from '../utils/response';

const ALL_SEMESTERS = [
  'Semester I','Semester II','Semester III','Semester IV',
  'Semester V','Semester VI','Semester VII','Semester VIII',
];

// ── GET /api/dashboard/admin?semester=Semester+VI ─────────────────────────────
export async function adminDashboard(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    // Semester filter — defaults to stored setting, falls back to Semester VI
    const semSetting = await Settings.findOne({ key: 'current_semester' });
    const semester   = (req.query.semester as string) ?? (semSetting?.value as string) ?? 'Semester VI';

    const threshold  = await Settings.findOne({ key: 'attendance_threshold' });
    const minAtt     = (threshold?.value as number) ?? 75;

    // Which years are in this semester
    const SEM_YEAR: Record<string, number> = {
      'Semester I': 1,   'Semester II': 1,
      'Semester III': 2, 'Semester IV': 2,
      'Semester V': 3,   'Semester VI': 3,
      'Semester VII': 4, 'Semester VIII': 4,
    };
    const yearForSem = SEM_YEAR[semester];

    const [
      totalStudents,
      activeStudents,
      inactiveStudents,
      totalCourses,
      totalNotices,
      highPriorityNotices,
      recentStudents,
      recentNotices,
      deptStats,
      yearStats,
      gradeDistribution,
      attendanceSummaryRaw,
      semStudentCount,
    ] = await Promise.all([
      Student.countDocuments(),
      Student.countDocuments({ status: 'Active' }),
      Student.countDocuments({ status: 'Inactive' }),
      Course.countDocuments(),
      Notice.countDocuments(),
      Notice.countDocuments({ priority: 'High' }),
      Student.find().sort({ createdAt: -1 }).limit(8),
      Notice.find().sort({ createdAt: -1 }).limit(5).populate('createdBy', 'name'),

      // Dept stats for selected semester's year
      Student.aggregate([
        ...(yearForSem ? [{ $match: { year: yearForSem } }] : []),
        { $group: { _id: '$department', count: { $sum: 1 }, avgCgpa: { $avg: '$cgpa' } } },
        { $sort: { count: -1 } },
      ]),

      Student.aggregate([
        { $group: { _id: '$year', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),

      // Grade distribution for selected semester
      Grade.aggregate([
        { $match: { semester } },
        { $group: { _id: '$grade', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),

      // Attendance summary
      Attendance.aggregate([
        {
          $group: {
            _id:     { student: '$student', course: '$course' },
            present: { $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] } },
            late:    { $sum: { $cond: [{ $eq: ['$status', 'Late'] },    1, 0] } },
            total:   { $sum: 1 },
          },
        },
        {
          $project: {
            percentage: {
              $round: [{
                $multiply: [{
                  $divide: [
                    { $add: ['$present', { $multiply: ['$late', 0.5] }] },
                    '$total',
                  ],
                }, 100],
              }, 1],
            },
          },
        },
        {
          $group: {
            _id:            null,
            avgAtt:         { $avg: '$percentage' },
            belowThreshold: { $sum: { $cond: [{ $lt:  ['$percentage', minAtt] }, 1, 0] } },
            aboveThreshold: { $sum: { $cond: [{ $gte: ['$percentage', minAtt] }, 1, 0] } },
          },
        },
      ]),

      // How many students in this semester
      Student.countDocuments(yearForSem ? { year: yearForSem } : {}),
    ]);

    const attStats = attendanceSummaryRaw[0] ?? { avgAtt:0, belowThreshold:0, aboveThreshold:0 };

    sendSuccess(res, {
      semester,
      allSemesters:  ALL_SEMESTERS,
      stats: {
        totalStudents,
        activeStudents,
        inactiveStudents,
        totalCourses,
        totalNotices,
        highPriorityNotices,
        avgAttendance:      Math.round(attStats.avgAtt ?? 0),
        belowThreshold:     attStats.belowThreshold ?? 0,
        aboveThreshold:     attStats.aboveThreshold ?? 0,
        attendanceThreshold: minAtt,
        semesterStudentCount: semStudentCount,
      },
      recentStudents,
      recentNotices,
      deptStats: deptStats.map((d: any) => ({
        department: d._id,
        shortName:  (d._id as string).split(' ')[0],
        count:      d.count,
        avgCgpa:    parseFloat((d.avgCgpa ?? 0).toFixed(2)),
      })),
      yearStats: yearStats.map((y: any) => ({
        year:  `Year ${y._id}`,
        count: y.count,
      })),
      gradeDistribution: gradeDistribution.map((g: any) => ({
        grade: g._id,
        count: g.count,
        fill: ['A+','A'].includes(g._id) ? '#059669'
            : ['B+','B'].includes(g._id) ? '#2563A8'
            : ['C+','C'].includes(g._id) ? '#D97706'
            : '#DC2626',
      })),
    });
  } catch (err) { next(err); }
}

// ── GET /api/dashboard/student ────────────────────────────────────────────────
export async function studentDashboard(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId  = req.user!._id;
    const student = await Student.findOne({ user: userId });
    if (!student) {
      sendSuccess(res, { student:null, stats:{}, grades:[], attendanceSummary:[], recentNotices:[] });
      return;
    }
    const sid = student._id;

    // Determine this student's semesters from their year
    const SEM_BY_YEAR: Record<number, { current: string; previous: string }> = {
      1: { current:'Semester II',    previous:'Semester I'    },
      2: { current:'Semester IV',    previous:'Semester III'  },
      3: { current:'Semester VI',    previous:'Semester V'    },
      4: { current:'Semester VIII',  previous:'Semester VII'  },
    };
    const sems = SEM_BY_YEAR[student.year] ?? { current:'Semester VI', previous:'Semester V' };

    const [gradesAll, attendanceAll, recentNotices, enrollments, threshold] = await Promise.all([
      Grade.find({ student: sid })
        .populate('course', 'courseId name department credits faculty')
        .sort({ semester: -1, updatedAt: -1 }),
      Attendance.find({ student: sid })
        .populate('course', 'courseId name department')
        .sort({ date: -1 }),
      Notice.find().sort({ createdAt: -1 }).limit(5).populate('createdBy', 'name'),
      Enrollment.find({ student: sid })
        .populate('course', 'courseId name department credits faculty enrolledCount'),
      Settings.findOne({ key: 'attendance_threshold' }),
    ]);

    const minAtt = (threshold?.value as number) ?? 75;

    // Attendance summary per course
    const attMap = new Map<string, any>();
    for (const rec of attendanceAll) {
      const c = rec.course as any;
      const key = c._id.toString();
      if (!attMap.has(key)) {
        attMap.set(key, {
          courseId:c.courseId, courseName:c.name, department:c.department,
          present:0, absent:0, late:0, total:0, records:[],
        });
      }
      const e = attMap.get(key)!;
      e.total++;
      if (rec.status === 'Present') e.present++;
      else if (rec.status === 'Absent') e.absent++;
      else e.late++;
      e.records.push({ date: rec.date, status: rec.status });
    }
    const attendanceSummary = Array.from(attMap.values()).map(s => ({
      ...s,
      percentage:     s.total ? Math.round(((s.present + s.late * 0.5) / s.total) * 100) : 0,
      belowThreshold: s.total ? Math.round(((s.present + s.late * 0.5) / s.total) * 100) < minAtt : false,
    }));

    const avgAtt = attendanceSummary.length
      ? Math.round(attendanceSummary.reduce((s, a) => s + a.percentage, 0) / attendanceSummary.length)
      : 0;

    // Grades grouped by semester
    const semMap = new Map<string, any[]>();
    for (const g of gradesAll) {
      if (!semMap.has(g.semester)) semMap.set(g.semester, []);
      semMap.get(g.semester)!.push({ grade:g.grade, gradePoints:g.gradePoints, course:g.course });
    }
    const gradesBySemester = Array.from(semMap.entries()).map(([semester, grades]) => ({
      semester,
      grades,
      gpa: grades.length
        ? parseFloat((grades.reduce((s:number, g:any) => s + g.gradePoints, 0) / grades.length).toFixed(2))
        : 0,
    }));

    const currentSemGrades = semMap.get(sems.current)  ?? [];
    const pastSemGrades    = semMap.get(sems.previous)  ?? [];
    const currentGpa = currentSemGrades.length
      ? parseFloat((currentSemGrades.reduce((s:number, g:any) => s + g.gradePoints, 0) / currentSemGrades.length).toFixed(2))
      : 0;
    const pastGpa = pastSemGrades.length
      ? parseFloat((pastSemGrades.reduce((s:number, g:any) => s + g.gradePoints, 0) / pastSemGrades.length).toFixed(2))
      : 0;

    sendSuccess(res, {
      student,
      sems,
      stats: {
        currentGpa,
        pastGpa,
        gpaTrend:        currentGpa >= pastGpa ? 'up' : 'down',
        enrolledCourses: enrollments.length,
        avgAttendance:   avgAtt,
        attendanceThreshold: minAtt,
        belowThreshold:  attendanceSummary.filter(a => a.belowThreshold).length,
      },
      grades:            gradesAll,
      gradesBySemester,
      attendanceSummary,
      attendanceRecords: attendanceAll,
      recentNotices,
      enrollments,
    });
  } catch (err) { next(err); }
}

// ── GET /api/dashboard/professor ──────────────────────────────────────────────
// Shows the professor's own courses with grade + attendance stats
export async function professorDashboard(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const professorName = req.user!.name;   // e.g. "Dr. Rajesh Sharma"

    // Find all courses this professor teaches
    const courses = await Course.find({ faculty: professorName });
    const courseIds = courses.map(c => c._id);

    if (courseIds.length === 0) {
      sendSuccess(res, {
        professorName,
        courses: [],
        stats: { totalCourses:0, totalStudents:0, avgGrade:0, avgAttendance:0 },
        recentNotices: [],
        courseStats: [],
      });
      return;
    }

    // Enrolled student count per course
    const enrollmentAgg = await (await import('../models/Enrollment.model')).Enrollment.aggregate([
      { $match: { course: { $in: courseIds } } },
      { $group: { _id: '$course', count: { $sum: 1 } } },
    ]);
    const enrollMap: Record<string, number> = {};
    for (const e of enrollmentAgg) enrollMap[e._id.toString()] = e.count;

    // Grade distribution per course
    const gradeAgg = await Grade.aggregate([
      { $match: { course: { $in: courseIds } } },
      {
        $group: {
          _id:        '$course',
          avgPoints:  { $avg: '$gradePoints' },
          totalGrades:{ $sum: 1 },
          distribution: { $push: '$grade' },
        },
      },
    ]);
    const gradeMap: Record<string, any> = {};
    for (const g of gradeAgg) gradeMap[g._id.toString()] = g;

    // Attendance per course
    const attAgg = await Attendance.aggregate([
      { $match: { course: { $in: courseIds } } },
      {
        $group: {
          _id:     '$course',
          present: { $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] } },
          late:    { $sum: { $cond: [{ $eq: ['$status', 'Late'] },    1, 0] } },
          total:   { $sum: 1 },
        },
      },
    ]);
    const attMap: Record<string, any> = {};
    for (const a of attAgg) attMap[a._id.toString()] = a;

    // Build per-course stats
    const courseStats = courses.map(c => {
      const cid  = c._id.toString();
      const att  = attMap[cid]  ?? { present:0, late:0, total:0 };
      const gr   = gradeMap[cid] ?? { avgPoints:0, totalGrades:0 };
      const pct  = att.total ? Math.round(((att.present + att.late * 0.5) / att.total) * 100) : 0;

      // Grade label from avg points
      const pts = parseFloat((gr.avgPoints ?? 0).toFixed(1));
      const avgGradeLabel = pts >= 9.5 ? 'A+' : pts >= 8.5 ? 'A' : pts >= 7.5 ? 'B+'
        : pts >= 6.5 ? 'B' : pts >= 5.5 ? 'C+' : pts >= 4.5 ? 'C' : pts >= 3.5 ? 'D' : 'F';

      return {
        courseId:         c.courseId,
        courseName:       c.name,
        department:       c.department,
        credits:          c.credits,
        enrolledCount:    enrollMap[cid] ?? c.enrolledCount,
        avgGradePoints:   pts,
        avgGradeLabel,
        attendancePercent: pct,
        totalGradeRecords: gr.totalGrades,
      };
    });

    // Totals for metric cards
    const totalStudents   = Object.values(enrollMap).reduce((s, n) => s + n, 0);
    const avgGrade        = courseStats.length
      ? parseFloat((courseStats.reduce((s, c) => s + c.avgGradePoints, 0) / courseStats.length).toFixed(1))
      : 0;
    const avgAttendance   = courseStats.length
      ? Math.round(courseStats.reduce((s, c) => s + c.attendancePercent, 0) / courseStats.length)
      : 0;

    const recentNotices = await Notice.find().sort({ createdAt: -1 }).limit(5).populate('createdBy', 'name');

    sendSuccess(res, {
      professorName,
      courses,
      stats: {
        totalCourses:  courses.length,
        totalStudents,
        avgGrade,
        avgAttendance,
      },
      courseStats,
      recentNotices,
    });
  } catch (err) { next(err); }
}
