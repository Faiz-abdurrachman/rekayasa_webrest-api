import prisma from '../config/database';
import { Prisma, Registration } from '@prisma/client';

export class RegistrationRepository {
  async create(data: Prisma.RegistrationUncheckedCreateInput): Promise<Registration> {
    return prisma.registration.create({ data });
  }

  async findById(id: string): Promise<Registration | null> {
    return prisma.registration.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true } },
        event: true,
      },
    });
  }

  async findByUserAndEvent(userId: string, eventId: string): Promise<Registration | null> {
    return prisma.registration.findUnique({
      where: { userId_eventId: { userId, eventId } },
    });
  }

  async findAll(): Promise<Registration[]> {
    return prisma.registration.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        event: { select: { id: true, title: true, date: true } },
      },
    });
  }

  async findByUserId(userId: string): Promise<Registration[]> {
    return prisma.registration.findMany({
      where: { userId },
      include: { event: true },
    });
  }

  async findByEventId(eventId: string): Promise<Registration[]> {
    return prisma.registration.findMany({
      where: { eventId },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
  }

  async countByEventId(eventId: string): Promise<number> {
    return prisma.registration.count({ where: { eventId, status: 'REGISTERED' } });
  }

  async update(id: string, data: Prisma.RegistrationUpdateInput): Promise<Registration> {
    return prisma.registration.update({ where: { id }, data });
  }

  async delete(id: string): Promise<Registration> {
    return prisma.registration.delete({ where: { id } });
  }
}

export default new RegistrationRepository();
