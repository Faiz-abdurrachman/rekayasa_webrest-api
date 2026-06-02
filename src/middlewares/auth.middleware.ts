import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthRequest, UserPayload } from '../types';
import { ApiError } from './error.middleware';
import prisma from '../config/database';
import { Role } from '@prisma/client';

export const protect = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    let token: string | undefined;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return next(new ApiError('You are not logged in. Please log in to get access.', 401));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as UserPayload;

    const currentUser = await prisma.user.findUnique({
      where: { id: decoded.id },
    });

    if (!currentUser) {
      return next(new ApiError('The user belonging to this token no longer exists.', 401));
    }

    req.user = {
      id: currentUser.id,
      email: currentUser.email,
      role: currentUser.role,
    };

    next();
  } catch (error) {
    return next(new ApiError('Invalid token. Please log in again.', 401));
  }
};

export const restrictTo = (...roles: Role[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new ApiError('You do not have permission to perform this action', 403)
      );
    }
    next();
  };
};

export const ownership = (resource: 'event' | 'registration') => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    const userId = req.user?.id;
    const resourceId = req.params.id;

    if (req.user?.role === Role.ADMIN) return next();

    if (resource === 'event') {
      const event = await prisma.event.findUnique({ where: { id: resourceId } });
      if (!event) return next(new ApiError('Event not found', 404));
      if (event.organizerId !== userId) {
        return next(new ApiError('You do not own this event', 403));
      }
    } else if (resource === 'registration') {
      const registration = await prisma.registration.findUnique({ where: { id: resourceId } });
      if (!registration) return next(new ApiError('Registration not found', 404));
      if (registration.userId !== userId) {
        return next(new ApiError('You do not own this registration', 403));
      }
    }

    next();
  };
};
