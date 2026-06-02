import { Request, Response } from 'express';
import authService from '../services/auth.service';
import { catchAsync } from '../utils/catchAsync';
import { sendSuccess } from '../utils/response.helper';
import { AuthRequest } from '../types';

export const register = catchAsync(async (req: Request, res: Response) => {
  const { user, token } = await authService.register(req.body);
  return sendSuccess(res, 'User berhasil didaftarkan', { user, token }, 201);
});

export const login = catchAsync(async (req: Request, res: Response) => {
  const { user, token } = await authService.login(req.body.email, req.body.password);
  return sendSuccess(res, 'Login berhasil', { user, token });
});

export const getProfile = catchAsync(async (req: AuthRequest, res: Response) => {
  const user = await authService.getProfile(req.user!.id);
  return sendSuccess(res, 'Profil berhasil diambil', { user });
});
