import { Router } from 'express';
import rateLimit  from 'express-rate-limit';
import { register, login, logout, getMe, changePassword } from '../controllers/auth.controller';
import { protect }           from '../middleware/auth.middleware';
import { validate }          from '../middleware/validate.middleware';
import { loginValidator, registerValidator, changePasswordValidator } from '../validators/auth.validators';

const router = Router();

// Strict rate limiter for login — 10 attempts per 15 minutes per IP
const loginLimiter = rateLimit({
  windowMs:        15 * 60 * 1000,
  max:             10,
  standardHeaders: true,
  legacyHeaders:   false,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again in 15 minutes.',
  },
});

// ── Public routes ─────────────────────────────────────────────────────────────
router.post('/register', registerValidator,           validate, register);
router.post('/login',    loginLimiter, loginValidator, validate, login);
router.post('/logout',   logout);

// ── Protected routes ──────────────────────────────────────────────────────────
router.get('/me',                  protect, getMe);
router.put('/change-password',     protect, changePasswordValidator, validate, changePassword);

export default router;
