import { body } from 'express-validator';

const DEPARTMENTS = [
  'Computer Science', 'Electronics', 'Mechanical',
  'Civil', 'Chemical', 'Information Technology',
];

export const createStudentValidator = [
  body('studentId').trim().escape().notEmpty().withMessage('Student ID is required'),
  body('name').trim().escape().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').trim().escape().isEmail().withMessage('Enter a valid email').normalizeEmail(),
  body('department').trim().escape().isIn(DEPARTMENTS).withMessage('Invalid department'),
  body('year').isInt({ min: 1, max: 4 }).withMessage('Year must be between 1 and 4'),
  body('cgpa').isFloat({ min: 0, max: 10 }).withMessage('CGPA must be between 0 and 10'),
  body('status').trim().escape().isIn(['Active', 'Inactive']).withMessage('Status must be Active or Inactive'),
];

export const updateStudentValidator = [
  body('name').optional().trim().escape().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').optional().trim().escape().isEmail().withMessage('Enter a valid email').normalizeEmail(),
  body('department').optional().trim().escape().isIn(DEPARTMENTS).withMessage('Invalid department'),
  body('year').optional().isInt({ min: 1, max: 4 }).withMessage('Year must be between 1 and 4'),
  body('cgpa').optional().isFloat({ min: 0, max: 10 }).withMessage('CGPA must be between 0 and 10'),
  body('status').optional().trim().escape().isIn(['Active', 'Inactive']).withMessage('Status must be Active or Inactive'),
];
