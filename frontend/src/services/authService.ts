import { apiClient } from './apiClient.js';
import type { UserDTO } from '@travelx/contracts';

export interface AuthResponse {
  user: UserDTO;
}

export const authService = {
  async register(data: {
    name: string;
    email: string;
    password: string;
    role: 'traveler' | 'operator';
  }): Promise<AuthResponse> {
    return apiClient<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  async login(credentials: { email: string; password: string }): Promise<AuthResponse> {
    return apiClient<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
  },

  async logout(): Promise<void> {
    await apiClient('/auth/logout', { method: 'POST' });
  },

  async getMe(): Promise<{ user: UserDTO }> {
    return apiClient<{ user: UserDTO }>('/auth/me');
  },

  async getPendingOperators(): Promise<{ operators: UserDTO[] }> {
    return apiClient<{ operators: UserDTO[] }>('/auth/operators/pending');
  },

  async approveOperator(id: string): Promise<{ user: UserDTO }> {
    return apiClient<{ user: UserDTO }>(`/auth/operators/${id}/approve`, {
      method: 'POST'
    });
  }
};

