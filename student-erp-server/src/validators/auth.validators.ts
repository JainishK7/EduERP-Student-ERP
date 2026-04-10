import { body } from 'express-validator';

export const loginValidator = [
  body('username')
    .trim().escape()
    .notEmpty().withMessage('Username is required')
    .isLength({ min: 2 }).withMessage('Username must be at least 2 characters'),
  body('password')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role')
    .trim().escape()
    .isIn(['admin', 'student', 'professor']).withMessage('Role must be admin, student, or professor'),
];

export const registerValidator = [
  body('name')
    .trim().escape()
    .isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('username')
    .trim().escape()
    .isLength({ min: 2 }).withMessage('Username must be at least 2 characters')
    .matches(/^[a-zA-Z0-9_]+$/).withMessage('Username can only contain letters, numbers, and underscores'),
  body('email')
    .trim().escape()
    .isEmail().withMessage('Enter a valid email address')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role')
    .trim().escape()
    .isIn(['admin', 'student', 'professor']).withMessage('Role must be admin, student, or professor'),
];

export const changePasswordValidator = [
  body('currentPassword')
    .isLength({ min: 6 }).withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
];
