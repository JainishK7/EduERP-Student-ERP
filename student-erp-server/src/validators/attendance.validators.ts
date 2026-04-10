import { body } from 'express-validator';

export const markAttendanceValidator = [
  body('courseId')
    .trim().escape()
    .notEmpty()
    .withMessage('Course ID is required'),
  body('date')
    .trim().escape()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('Date must be in YYYY-MM-DD format'),
  body('records')
    .isArray({ min: 1 })
    .withMessage('Records must be a non-empty array'),
  body('records.*.studentId')
    .trim().escape()
    .notEmpty()
    .withMessage('Each record must have a studentId'),
  body('records.*.status')
    .trim().escape()
    .isIn(['Present', 'Absent', 'Late'])
    .withMessage('Status must be Present, Absent, or Late'),
];
