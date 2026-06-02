import registrationRepository from '../repositories/registration.repository';
import eventRepository from '../repositories/event.repository';
import { ApiError } from '../middlewares/error.middleware';
import { Prisma, RegistrationStatus } from '@prisma/client';

export class RegistrationService {
  async registerForEvent(userId: string, eventId: string) {
    const event = await eventRepository.findById(eventId);
    if (!event) throw new ApiError('Event not found', 404);

    // Rule: Prevent registration for past/completed events
    if (new Date(event.date) < new Date() || event.status === 'COMPLETED') {
      throw new ApiError('Cannot register for past or completed events', 400);
    }

    if (event.status === 'CANCELLED') {
      throw new ApiError('Cannot register for a cancelled event', 400);
    }

    // Rule: Prevent duplicate registrations
    const existingRegistration = await registrationRepository.findByUserAndEvent(userId, eventId);
    if (existingRegistration) {
      throw new ApiError('You are already registered for this event', 400);
    }

    // Rule: Prevent registration when event capacity is full
    const currentRegistrations = await registrationRepository.countByEventId(eventId);
    if (currentRegistrations >= event.capacity) {
      throw new ApiError('Event is already at full capacity', 400);
    }

    return registrationRepository.create({
      userId,
      eventId,
      status: RegistrationStatus.REGISTERED,
    });
  }

  async getAllRegistrations() {
    return registrationRepository.findAll();
  }

  async getRegistrationById(id: string) {
    const registration = await registrationRepository.findById(id);
    if (!registration) throw new ApiError('Registration not found', 404);
    return registration;
  }

  async getUserRegistrations(userId: string) {
    return registrationRepository.findByUserId(userId);
  }

  async updateRegistration(id: string, data: Prisma.RegistrationUpdateInput) {
    await this.getRegistrationById(id);
    return registrationRepository.update(id, data);
  }

  async cancelRegistration(id: string) {
    await this.getRegistrationById(id);
    return registrationRepository.update(id, { status: RegistrationStatus.CANCELLED });
  }

  async deleteRegistration(id: string) {
    await this.getRegistrationById(id);
    return registrationRepository.delete(id);
  }
}

export default new RegistrationService();
