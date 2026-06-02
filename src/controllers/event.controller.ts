import { Request, Response } from 'express';
import eventService from '../services/event.service';
import { catchAsync } from '../utils/catchAsync';
import { sendSuccess } from '../utils/response.helper';
import { AuthRequest } from '../types';

export const createEvent = catchAsync(async (req: AuthRequest, res: Response) => {
  const event = await eventService.createEvent({
    ...req.body,
    organizerId: req.user!.id,
    date: new Date(req.body.date),
  });
  return sendSuccess(res, 'Event berhasil dibuat', { event }, 201);
});

export const getAllEvents = catchAsync(async (req: Request, res: Response) => {
  const result = await eventService.getAllEvents(req.query as any);
  return sendSuccess(res, 'Daftar event berhasil diambil', result);
});

export const getEventById = catchAsync(async (req: Request, res: Response) => {
  const event = await eventService.getEventById(req.params.id);
  return sendSuccess(res, 'Detail event berhasil diambil', { event });
});

export const updateEvent = catchAsync(async (req: Request, res: Response) => {
  const updateData = { ...req.body };
  if (updateData.date) updateData.date = new Date(updateData.date);
  
  const event = await eventService.updateEvent(req.params.id, updateData);
  return sendSuccess(res, 'Event berhasil diperbarui', { event });
});

export const deleteEvent = catchAsync(async (req: Request, res: Response) => {
  await eventService.deleteEvent(req.params.id);
  return sendSuccess(res, 'Event berhasil dihapus', null, 204);
});
