import api from './axios';
import type { LoginCredentials, LoginResponse, ApiResponse } from '@/types';

export const authApi = {
  /** POST /auth/login — sends username + password + role */
  login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    const { data } = await api.post<ApiResponse<LoginResponse>>('/auth/login', {
      username: credentials.username,
      password: credentials.password,
      role:     credentials.role,
    });
    return data.data;
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
  },

  me: async (): Promise<LoginResponse['user']> => {
    const { data } = await api.get<ApiResponse<LoginResponse['user']>>('/auth/me');
    return data.data;
  },
};
