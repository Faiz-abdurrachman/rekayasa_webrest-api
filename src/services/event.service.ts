import eventRepository, { EventFilter } from '../repositories/event.repository';
import { ApiError } from '../middlewares/error.middleware';
import { Prisma } from '@prisma/client';

export class EventService {
  async createEvent(data: Prisma.EventUncheckedCreateInput) {
    return eventRepository.create(data);
  }

  async getAllEvents(filter: EventFilter) {
    return eventRepository.findAll(filter);
  }

  async getEventById(id: string) {
    const event = await eventRepository.findById(id);
    if (!event) throw new ApiError('Event not found', 404);
    return event;
  }

  async updateEvent(id: string, data: Prisma.EventUpdateInput) {
    await this.getEventById(id); // Check existence
    return eventRepository.update(id, data);
  }

  async deleteEvent(id: string) {
    await this.getEventById(id); // Check existence
    return eventRepository.delete(id);
  }
}

export default new EventService();
