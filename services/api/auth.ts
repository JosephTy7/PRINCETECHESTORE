import { apiClient } from './client';

interface LoginRequest {
  email: string;
  password: string;
}

interface RegisterRequest {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  password: string;
  password2: string;
}

interface AuthResponse {
  access: string;
  refresh: string;
  user?: any;
}

interface TokenRefreshRequest {
  refresh: string;
}

class AuthService {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    return apiClient.post('/login/', credentials);
  }

  async register(data: RegisterRequest): Promise<AuthResponse> {
    return apiClient.post('/register/', data);
  }

  async logout(): Promise<void> {
    return apiClient.post('/logout/');
  }

  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    return apiClient.post('/refresh/', { refresh: refreshToken });
  }
}

export const authService = new AuthService();
export type { AuthResponse, LoginRequest, RegisterRequest, TokenRefreshRequest };

