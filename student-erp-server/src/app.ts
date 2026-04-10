import express, { Application, Request, Response } from 'express';
import cors      from 'cors';
import helmet    from 'helmet';
import morgan    from 'morgan';
import rateLimit from 'express-rate-limit';
import fs        from 'fs';
import path      from 'path';

import { ENV }            from './config/env';
import { errorHandler }   from './middleware/error.middleware';

import authRoutes       from './routes/auth.routes';
import studentRoutes    from './routes/student.routes';
import courseRoutes     from './routes/course.routes';
import attendanceRoutes from './routes/attendance.routes';
import gradeRoutes      from './routes/grade.routes';
import noticeRoutes     from './routes/notice.routes';
import dashboardRoutes   from './routes/dashboard.routes';
import settingsRoutes   from './routes/settings.routes';
import enrollmentRoutes from './routes/enrollment.routes';
import timetableRoutes from './routes/timetable.routes';
import feeRoutes       from './routes/fee.routes';

const app: Application = express();

// ── Security headers ──────────────────────────────────────────────────────────
app.use(helmet());

// ── CORS ──────────────────────────────────────────────────────────────────────
app.use(
  cors({
    origin:         ENV.CLIENT_URL,
    credentials:    true,
    methods:        ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);

// ── Request logging ───────────────────────────────────────────────────────────
if (ENV.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Write all requests to logs/access.log in all environments
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });
const accessLogStream = fs.createWriteStream(
  path.join(logsDir, 'access.log'),
  { flags: 'a' },
);
app.use(morgan('combined', { stream: accessLogStream }));

// ── Body parser ───────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// ── Global rate limiter (all /api routes) ─────────────────────────────────────
app.use(
  '/api',
  rateLimit({
    windowMs:        15 * 60 * 1000,
    max:             200,
    message:         { success: false, message: 'Too many requests. Please slow down.' },
    standardHeaders: true,
    legacyHeaders:   false,
  }),
);

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ success: true, message: 'EduERP API is running.', env: ENV.NODE_ENV });
});

// ── API routes ────────────────────────────────────────────────────────────────
app.use('/api/auth',       authRoutes);
app.use('/api/students',   studentRoutes);
app.use('/api/courses',    courseRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/grades',     gradeRoutes);
app.use('/api/notices',    noticeRoutes);
app.use('/api/dashboard',   dashboardRoutes);
app.use('/api/settings',    settingsRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api/timetable',   timetableRoutes);
app.use('/api/fees',        feeRoutes);

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

// ── Global error handler (must be last) ───────────────────────────────────────
app.use(errorHandler);

export default app;