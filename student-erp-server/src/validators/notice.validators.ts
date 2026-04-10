import { body } from 'express-validator';

export const createNoticeValidator = [
  body('title')
    .trim().escape()
    .isLength({ min: 5 })
    .withMessage('Title must be at least 5 characters'),
  body('body')
    .trim().escape()
    .isLength({ min: 10 })
    .withMessage('Content must be at least 10 characters'),
  body('type')
    .trim().escape()
    .isIn(['General', 'Exam', 'Event', 'Academic'])
    .withMessage('Type must be General, Exam, Event, or Academic'),
  body('priority')
    .trim().escape()
    .isIn(['High', 'Medium', 'Low'])
    .withMessage('Priority must be High, Medium, or Low'),
];
