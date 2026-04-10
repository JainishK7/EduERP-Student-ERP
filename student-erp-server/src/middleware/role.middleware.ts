import { Request, Response, NextFunction } from 'express';
import { UserRole } from '../models/User.model';
import { sendError } from '../utils/response';

/**
 * requireRole(...roles)
 * Use after protect() middleware.
 * Passes if req.user.role is in the allowed roles list, else 403.
 *
 * Example:
 *   router.post('/', protect, requireRole('admin'), createCourse);
 */
export function requireRole(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendError(res, 'Authentication required.', 401);
      return;
    }
    if (!roles.includes(req.user.role as UserRole)) {
      sendError(
        res,
        `Access denied. Requires role: ${roles.join(' or ')}.`,
        403,
      );
      return;
    }
    next();
  };
}
