import { Router } from 'express';
import {
  forgotPassword,
  login,
  logout,
  register,
  resendVerification,
  resetPassword,
  showForgotPassword,
  showLogin,
  showRegister,
  showResetPassword,
  verifyEmail,
} from '../controllers/authController.js';
import { requireAuth } from '../middlewares/auth.js';
import { loginRateLimit, registerRateLimit } from '../middlewares/rateLimit.js';

export const authRouter = Router();

authRouter.get('/login', showLogin);
authRouter.post('/login', loginRateLimit, login);
authRouter.get('/register', showRegister);
authRouter.post('/register', registerRateLimit, register);
authRouter.get('/forgot-password', showForgotPassword);
authRouter.post('/forgot-password', forgotPassword);
authRouter.get('/reset-password', showResetPassword);
authRouter.post('/reset-password', resetPassword);
authRouter.get('/verify-email', verifyEmail);
authRouter.post('/verify-email/resend', requireAuth, resendVerification);
authRouter.post('/logout', logout);