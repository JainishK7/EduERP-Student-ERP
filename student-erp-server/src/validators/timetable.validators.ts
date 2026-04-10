import { body } from 'express-validator';

const DAYS     = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const TYPES    = ['Lecture','Lab','Tutorial'];
const SEMESTERS = ['Semester I','Semester II','Semester III','Semester IV','Semester V','Semester VI','Semester VII','Semester VIII'];

export const createTimetableValidator = [
  body('course').notEmpty().withMessage('Course ID is required').isMongoId().withMessage('Invalid course ID'),
  body('day').trim().isIn(DAYS).withMessage('Invalid day'),
  body('startTime').trim().matches(/^\d{2}:\d{2}$/).withMessage('Start time must be in HH:MM format'),
  body('endTime').trim().matches(/^\d{2}:\d{2}$/).withMessage('End time must be in HH:MM format'),
  body('room').trim().escape().notEmpty().withMessage('Room is required'),
  body('semester').trim().isIn(SEMESTERS).withMessage('Invalid semester'),
  body('type').trim().isIn(TYPES).withMessage('Type must be Lecture, Lab, or Tutorial'),
];

export const updateTimetableValidator = [
  body('day').optional().trim().isIn(DAYS).withMessage('Invalid day'),
  body('startTime').optional().trim().matches(/^\d{2}:\d{2}$/).withMessage('Start time must be in HH:MM format'),
  body('endTime').optional().trim().matches(/^\d{2}:\d{2}$/).withMessage('End time must be in HH:MM format'),
  body('room').optional().trim().escape().notEmpty().withMessage('Room is required'),
  body('semester').optional().trim().isIn(SEMESTERS).withMessage('Invalid semester'),
  body('type').optional().trim().isIn(TYPES).withMessage('Type must be Lecture, Lab, or Tutorial'),
];
