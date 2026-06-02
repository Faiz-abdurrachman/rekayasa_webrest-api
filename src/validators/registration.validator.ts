import { z } from 'zod';
import { RegistrationStatus } from '@prisma/client';

export const createRegistrationSchema = z.object({
  body: z.object({
    eventId: z.string().uuid(),
  }),
});

export const updateRegistrationSchema = z.object({
  body: z.object({
    status: z.nativeEnum(RegistrationStatus),
  }),
});
