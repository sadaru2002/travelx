import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { ApiError, Principal, UserDTO } from '@travelx/contracts';
import { userRepository, UserRepository } from '../repositories/user.repository.js';
import { IUser } from '../models/user.model.js';
import { config } from '../config/environment.js';
import { authEventEmitter } from '../events/auth.events.js';

export class AuthService {
  constructor(private userRepo: UserRepository = userRepository) {}

  toUserDTO(user: IUser): UserDTO {
    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      operatorApproved: user.operatorApproved,
      active: user.active,
      createdAt: user.createdAt?.toISOString(),
      updatedAt: user.updatedAt?.toISOString()
    };
  }

  generateToken(principal: Principal): string {
    return jwt.sign(principal, config.jwtSecret, {
      expiresIn: '8h',
      algorithm: 'HS256'
    });
  }

  async register(data: {
    name: string;
    email: string;
    password: string;
    role: 'traveler' | 'operator';
  }): Promise<{ user: UserDTO; token: string }> {
    const existing = await this.userRepo.findByEmail(data.email);
    if (existing) {
      throw ApiError.conflict('An account with this email address already exists');
    }

    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(data.password, salt);

    const user = await this.userRepo.create({
      name: data.name,
      email: data.email.toLowerCase(),
      passwordHash,
      role: data.role,
      operatorApproved: false,
      active: true
    });

    authEventEmitter.emit({
      type: 'user.registered',
      userId: user._id.toString(),
      email: user.email,
      timestamp: new Date().toISOString()
    });

    const principal: Principal = {
      sub: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role
    };

    const token = this.generateToken(principal);
    return { user: this.toUserDTO(user), token };
  }

  async login(credentials: {
    email: string;
    password: string;
  }): Promise<{ user: UserDTO; token: string }> {
    const user = await this.userRepo.findByEmail(credentials.email, true);
    if (!user || !user.active) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(credentials.password, user.passwordHash);
    if (!isMatch) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    const principal: Principal = {
      sub: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role
    };

    const token = this.generateToken(principal);
    return { user: this.toUserDTO(user), token };
  }

  async getCurrentUser(userId: string): Promise<UserDTO> {
    const user = await this.userRepo.findById(userId);
    if (!user || !user.active) {
      throw ApiError.unauthorized('User account is inactive or not found');
    }
    return this.toUserDTO(user);
  }

  async getPendingOperators(): Promise<UserDTO[]> {
    const operators = await this.userRepo.findPendingOperators();
    return operators.map((op) => this.toUserDTO(op));
  }

  async approveOperator(operatorId: string): Promise<UserDTO> {
    const user = await this.userRepo.approveOperator(operatorId);
    if (!user) {
      throw ApiError.notFound('Pending operator not found');
    }

    authEventEmitter.emit({
      type: 'operator.approved',
      userId: user._id.toString(),
      email: user.email,
      timestamp: new Date().toISOString()
    });

    return this.toUserDTO(user);
  }

  async getInternalUser(userId: string): Promise<UserDTO> {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw ApiError.notFound('User not found');
    }
    return this.toUserDTO(user);
  }
}

export const authService = new AuthService();

