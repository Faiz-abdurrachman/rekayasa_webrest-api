import * as bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import userRepository from '../repositories/user.repository';
import { ApiError } from '../middlewares/error.middleware';
import { Prisma } from '@prisma/client';

export class AuthService {
  async register(data: Prisma.UserCreateInput) {
    const existingUser = await userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new ApiError('Email already in use', 400);
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const user = await userRepository.create({
      ...data,
      password: hashedPassword,
    });

    const token = this.generateToken(user.id, user.email, user.role);
    return { user, token };
  }

  async login(email: string, pass: string) {
    const user = await userRepository.findByEmail(email);
    if (!user || !(await bcrypt.compare(pass, user.password))) {
      throw new ApiError('Invalid email or password', 401);
    }

    const token = this.generateToken(user.id, user.email, user.role);
    return { user, token };
  }

  async getProfile(id: string) {
    const user = await userRepository.findById(id);
    if (!user) throw new ApiError('User not found', 404);
    return user;
  }

  private generateToken(id: string, email: string, role: string) {
    return jwt.sign({ id, email, role }, process.env.JWT_SECRET!, {
      expiresIn: process.env.JWT_EXPIRES_IN,
    });
  }
}

export default new AuthService();
