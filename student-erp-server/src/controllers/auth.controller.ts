import { Request, Response, NextFunction } from 'express';
import { User } from '../models/User.model';
import { signToken } from '../utils/jwt';
import { sendSuccess, sendError } from '../utils/response';

// ── POST /api/auth/register ───────────────────────────────────────────────────
export async function register(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { name, username, email, password, role } = req.body as {
      name: string; username: string; email: string; password: string; role: string;
    };

    const existing = await User.findOne({ $or: [{ username }, { email }] });
    if (existing) {
      sendError(res, 'Username or email already in use.', 409);
      return;
    }

    const user  = await User.create({ name, username, email, password, role });
    const token = signToken({ id: user._id.toString(), role: user.role });
    sendSuccess(res, { token, user: user.toJSON() }, 'Account created successfully.', 201);
  } catch (err) {
    next(err);
  }
}

// ── POST /api/auth/login ──────────────────────────────────────────────────────
export async function login(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { username, password, role } = req.body as {
      username: string; password: string; role: string;
    };

    // Find by username + role — include password for comparison
    const user = await User.findOne({
      username: username.toLowerCase().trim(),
      role,
    }).select('+password');

    if (!user) {
      sendError(res, 'Invalid username, password, or role.', 401);
      return;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      sendError(res, 'Invalid username, password, or role.', 401);
      return;
    }

    const token = signToken({ id: user._id.toString(), role: user.role });
    sendSuccess(res, { token, user: user.toJSON() }, 'Login successful');
  } catch (err) {
    next(err);
  }
}

// ── POST /api/auth/logout ─────────────────────────────────────────────────────
export function logout(_req: Request, res: Response): void {
  sendSuccess(res, null, 'Logged out successfully');
}

// ── GET /api/auth/me ──────────────────────────────────────────────────────────
export async function getMe(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await User.findById(req.user!._id);
    if (!user) { sendError(res, 'User not found.', 404); return; }
    sendSuccess(res, user, 'User fetched');
  } catch (err) {
    next(err);
  }
}

// ── PUT /api/auth/change-password ─────────────────────────────────────────────
export async function changePassword(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { currentPassword, newPassword } = req.body as {
      currentPassword: string; newPassword: string;
    };

    const user = await User.findById(req.user!._id).select('+password');
    if (!user) { sendError(res, 'User not found.', 404); return; }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      sendError(res, 'Current password is incorrect.', 401);
      return;
    }

    user.password = newPassword;
    await user.save();
    sendSuccess(res, null, 'Password changed successfully.');
  } catch (err) {
    next(err);
  }
}
