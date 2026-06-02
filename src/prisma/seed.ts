import { PrismaClient, Role, RegistrationStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('Password123!', 10);

  // 1. Create Users
  const admin = await prisma.user.upsert({
    where: { email: 'admin@event.com' },
    update: {},
    create: {
      email: 'admin@event.com',
      name: 'Admin User',
      password: hashedPassword,
      role: Role.ADMIN,
    },
  });

  const organizer = await prisma.user.upsert({
    where: { email: 'organizer@event.com' },
    update: {},
    create: {
      email: 'organizer@event.com',
      name: 'Organizer User',
      password: hashedPassword,
      role: Role.ORGANIZER,
    },
  });

  const attendee = await prisma.user.upsert({
    where: { email: 'attendee@event.com' },
    update: {},
    create: {
      email: 'attendee@event.com',
      name: 'Attendee User',
      password: hashedPassword,
      role: Role.ATTENDEE,
    },
  });

  console.log('Users created:', { admin: admin.id, organizer: organizer.id, attendee: attendee.id });

  // 2. Create Events
  const event1 = await prisma.event.create({
    data: {
      title: 'Tech Startup Summit 2026',
      description: 'The biggest gathering of tech startups in Southeast Asia.',
      date: new Date('2026-08-15T09:00:00Z'),
      location: 'Jakarta Convention Center',
      capacity: 100,
      category: 'TECH',
      status: 'UPCOMING',
      organizerId: organizer.id,
    },
  });

  const event2 = await prisma.event.create({
    data: {
      title: 'AI & Future Workshop',
      description: 'Hands-on workshop on the future of Generative AI.',
      date: new Date('2026-09-20T10:00:00Z'),
      location: 'Bandung Tech Hub',
      capacity: 50,
      category: 'WORKSHOP',
      status: 'UPCOMING',
      organizerId: organizer.id,
    },
  });

  console.log('Events created:', { event1: event1.id, event2: event2.id });

  // 3. Create Registrations
  await prisma.registration.create({
    data: {
      userId: attendee.id,
      eventId: event1.id,
      status: RegistrationStatus.REGISTERED,
    },
  });

  console.log('Registrations created');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
