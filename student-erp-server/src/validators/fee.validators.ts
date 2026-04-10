import { body } from 'express-validator';

const FEE_TYPES  = ['Tuition','Library','Lab','Exam'];
const FEE_STATUS = ['Paid','Pending','Overdue','Partial'];

export const createFeeValidator = [
  body('student').notEmpty().isMongoId().withMessage('Valid student ID is required'),
  body('semester').trim().notEmpty().withMessage('Semester is required'),
  body('feeType').trim().isIn(FEE_TYPES).withMessage('Invalid fee type'),
  body('amount').isFloat({ min: 0 }).withMessage('Amount must be a positive number'),
  body('dueDate').isISO8601().withMessage('Due date must be a valid date'),
  body('status').optional().trim().isIn(FEE_STATUS).withMessage('Invalid status'),
  body('paidAmount').optional().isFloat({ min: 0 }).withMessage('Paid amount must be positive'),
];

export const updateFeeValidator = [
  body('status').optional().trim().isIn(FEE_STATUS).withMessage('Invalid status'),
  body('paidAmount').optional().isFloat({ min: 0 }).withMessage('Paid amount must be positive'),
  body('paidDate').optional().isISO8601().withMessage('Paid date must be a valid date'),
  body('transactionId').optional().trim().escape(),
  body('remarks').optional().trim().escape(),
  body('amount').optional().isFloat({ min: 0 }).withMessage('Amount must be positive'),
];
