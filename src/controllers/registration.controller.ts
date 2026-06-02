import { Request, Response } from 'express';
import registrationService from '../services/registration.service';
import { catchAsync } from '../utils/catchAsync';
import { sendSuccess } from '../utils/response.helper';
import { AuthRequest } from '../types';

export const registerForEvent = catchAsync(async (req: AuthRequest, res: Response) => {
  const registration = await registrationService.registerForEvent(req.user!.id, req.body.eventId);
  return sendSuccess(res, 'Berhasil mendaftar ke event', { registration }, 201);
});

export const getAllRegistrations = catchAsync(async (req: Request, res: Response) => {
  const registrations = await registrationService.getAllRegistrations();
  return sendSuccess(res, 'Daftar registrasi berhasil diambil', { registrations });
});

export const getRegistrationById = catchAsync(async (req: Request, res: Response) => {
  const registration = await registrationService.getRegistrationById(req.params.id);
  return sendSuccess(res, 'Detail registrasi berhasil diambil', { registration });
});

export const getMyRegistrations = catchAsync(async (req: AuthRequest, res: Response) => {
  const registrations = await registrationService.getUserRegistrations(req.user!.id);
  return sendSuccess(res, 'Daftar registrasi Anda berhasil diambil', { registrations });
});

export const updateRegistration = catchAsync(async (req: Request, res: Response) => {
  const registration = await registrationService.updateRegistration(req.params.id, req.body);
  return sendSuccess(res, 'Registrasi berhasil diperbarui', { registration });
});

export const deleteRegistration = catchAsync(async (req: Request, res: Response) => {
  await registrationService.deleteRegistration(req.params.id);
  return sendSuccess(res, 'Registrasi berhasil dihapus', null, 204);
});
