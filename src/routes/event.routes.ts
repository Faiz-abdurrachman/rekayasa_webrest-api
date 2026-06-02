import { Router } from 'express';
import * as eventController from '../controllers/event.controller';
import { protect, restrictTo, ownership } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { createEventSchema, updateEventSchema, eventQuerySchema } from '../validators/event.validator';
import { Role } from '@prisma/client';

const router = Router();

router.get('/', validate(eventQuerySchema), eventController.getAllEvents);
router.get('/:id', eventController.getEventById);

// Protected routes
router.use(protect);

router.post(
  '/',
  restrictTo(Role.ADMIN, Role.ORGANIZER),
  validate(createEventSchema),
  eventController.createEvent
);

router.patch(
  '/:id',
  restrictTo(Role.ADMIN, Role.ORGANIZER),
  ownership('event'),
  validate(updateEventSchema),
  eventController.updateEvent
);

router.delete(
  '/:id',
  restrictTo(Role.ADMIN, Role.ORGANIZER),
  ownership('event'),
  eventController.deleteEvent
);

export default router;
