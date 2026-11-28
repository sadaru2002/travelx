import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthService } from '../services/auth.service.js';
import { UserRepository } from '../repositories/user.repository.js';
import bcrypt from 'bcryptjs';

describe('AuthService Unit Tests', () => {
  let authService: AuthService;
  let mockUserRepo: UserRepository;

  beforeEach(() => {
    mockUserRepo = {
      findById: vi.fn(),
      findByEmail: vi.fn(),
      create: vi.fn(),
      findPendingOperators: vi.fn(),
      approveOperator: vi.fn(),
      updateActiveStatus: vi.fn()
    } as unknown as UserRepository;

    authService = new AuthService(mockUserRepo);
  });

  it('rejects registration when email already exists', async () => {
    vi.spyOn(mockUserRepo, 'findByEmail').mockResolvedValue({
      _id: '507f1f77bcf86cd799439011',
      email: 'existing@travelx.com'
    } as any);

    await expect(
      authService.register({
        name: 'Test Operator',
        email: 'existing@travelx.com',
        password: 'password123',
        role: 'operator'
      })
    ).rejects.toThrow('An account with this email address already exists');
  });

  it('creates user and signs token on successful registration', async () => {
    vi.spyOn(mockUserRepo, 'findByEmail').mockResolvedValue(null);
    vi.spyOn(mockUserRepo, 'create').mockResolvedValue({
      _id: '507f1f77bcf86cd799439011',
      name: 'John Traveler',
      email: 'john@travelx.com',
      role: 'traveler',
      operatorApproved: false,
      active: true,
      createdAt: new Date(),
      updatedAt: new Date()
    } as any);

    const result = await authService.register({
      name: 'John Traveler',
      email: 'john@travelx.com',
      password: 'password123',
      role: 'traveler'
    });

    expect(result.user.name).toBe('John Traveler');
    expect(result.user.email).toBe('john@travelx.com');
    expect(result.token).toBeDefined();
  });
});

