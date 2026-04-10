import { Router, Request, Response, NextFunction } from 'express';
import { Enrollment } from '../models/Enrollment.model';
import { protect }    from '../middleware/auth.middleware';
import { sendSuccess } from '../utils/response';

const router = Router();

router.use(protect);

// GET /api/enrollments/student/:studentId
router.get('/student/:studentId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const enrollments = await Enrollment.find({ student: req.params.studentId })
      .populate('course', 'courseId name department credits faculty enrolledCount')
      .sort({ createdAt: -1 });
    sendSuccess(res, enrollments);
  } catch (err) { next(err); }
});

// GET /api/enrollments/course/:courseId
router.get('/course/:courseId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const enrollments = await Enrollment.find({ course: req.params.courseId })
      .populate('student', 'studentId name department year')
      .sort({ createdAt: -1 });
    sendSuccess(res, enrollments);
  } catch (err) { next(err); }
});

export default router;
