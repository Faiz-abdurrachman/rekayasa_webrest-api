import { Router } from 'express';
import * as registrationController from '../controllers/registration.controller';
import { protect, restrictTo, ownership } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { createRegistrationSchema, updateRegistrationSchema } from '../validators/registration.validator';
import { Role } from '@prisma/client';

const router = Router();

router.use(protect);

router.post(
  '/',
  restrictTo(Role.ATTENDEE, Role.ADMIN),
  validate(createRegistrationSchema),
  registrationController.registerForEvent
);

router.get('/my', registrationController.getMyRegistrations);

router.get(
  '/',
  restrictTo(Role.ADMIN),
  registrationController.getAllRegistrations
);

router.get(
  '/:id',
  ownership('registration'),
  registrationController.getRegistrationById
);

router.patch(
  '/:id',
  restrictTo(Role.ADMIN), // Only Admin can update registration status (e.g. to ATTENDED)
  validate(updateRegistrationSchema),
  registrationController.updateRegistration
);

router.delete(
  '/:id',
  ownership('registration'),
  registrationController.deleteRegistration
);

export default router;
