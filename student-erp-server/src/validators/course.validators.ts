import { body } from 'express-validator';

const DEPARTMENTS = [
  'Computer Science', 'Electronics', 'Mechanical',
  'Civil', 'Chemical', 'Information Technology',
];

export const createCourseValidator = [
  body('courseId').trim().escape().notEmpty().withMessage('Course ID is required'),
  body('name').trim().escape().isLength({ min: 3 }).withMessage('Course name must be at least 3 characters'),
  body('department').trim().escape().isIn(DEPARTMENTS).withMessage('Invalid department'),
  body('credits').isInt({ min: 1, max: 6 }).withMessage('Credits must be between 1 and 6'),
  body('faculty').trim().escape().isLength({ min: 2 }).withMessage('Faculty name is required'),
];

export const updateCourseValidator = [
  body('name').optional().trim().escape().isLength({ min: 3 }).withMessage('Course name must be at least 3 characters'),
  body('department').optional().trim().escape().isIn(DEPARTMENTS).withMessage('Invalid department'),
  body('credits').optional().isInt({ min: 1, max: 6 }).withMessage('Credits must be between 1 and 6'),
  body('faculty').optional().trim().escape().isLength({ min: 2 }).withMessage('Faculty name is required'),
];
