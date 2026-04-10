import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';

/**
 * validate — reads express-validator results from the request.
 * Place after validator chain arrays in routes.
 * Returns 422 with field-level error messages if validation fails.
 */
export function validate(req: Request, res: Response, next: NextFunction): void {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors:  errors.array().map((e) => ({
        field:   (e as { path?: string }).path ?? 'unknown',
        message: e.msg,
      })),
    });
    return;
  }
  next();
}
