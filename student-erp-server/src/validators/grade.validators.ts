import { body } from 'express-validator';

export const updateGradeValidator = [
  body('grade')
    .trim().escape()
    .isIn(['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F'])
    .withMessage('Grade must be one of: A+, A, B+, B, C+, C, D, F'),
];
