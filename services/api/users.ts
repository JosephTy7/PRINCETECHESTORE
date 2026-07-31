import { apiClient } from './client';

interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  is_active: boolean;
  is_suspended: boolean;
  created_at: string;
  updated_at: string;
}

interface UpdateProfileRequest {
  first_name?: string;
  last_name?: string;
  email?: string;
}

interface ChangePasswordRequest {
  old_password: string;
  new_password: string;
}

interface UserProfile {
  id: number;
  user: number;
  bio?: string;
  avatar?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  country?: string;
}

class UserService {
  // User List and Create
  async getUsers(params?: any): Promise<{ results: User[]; count: number }> {
    return apiClient.get('/users/', { params });
  }

  async createUser(userData: Partial<User>): Promise<User> {
    return apiClient.post('/users/', userData);
  }

  // User Detail
  async getUser(id: number): Promise<User> {
    return apiClient.get(`/users/${id}/`);
  }

  async updateUser(id: number, userData: Partial<User>): Promise<User> {
    return apiClient.patch(`/users/${id}/`, userData);
  }

  async deleteUser(id: number): Promise<void> {
    return apiClient.delete(`/users/${id}/`);
  }

  // Current User
  async getCurrentUser(): Promise<User> {
    return apiClient.get('/users/me/');
  }

  async updateProfile(data: UpdateProfileRequest): Promise<User> {
    return apiClient.put('/users/me/update/', data);
  }

  async changePassword(data: ChangePasswordRequest): Promise<any> {
    return apiClient.post('/users/me/change-password/', data);
  }

  // User Status Management
  async activateUser(id: number): Promise<User> {
    return apiClient.post(`/users/${id}/activate/`);
  }

  async deactivateUser(id: number): Promise<User> {
    return apiClient.post(`/users/${id}/deactivate/`);
  }

  async suspendUser(id: number): Promise<User> {
    return apiClient.post(`/users/${id}/suspend/`);
  }

  async unsuspendUser(id: number): Promise<User> {
    return apiClient.post(`/users/${id}/unsuspend/`);
  }

  async getUserStatus(id: number): Promise<any> {
    return apiClient.get(`/users/${id}/status/`);
  }

  // User Profiles
  async getUserProfiles(params?: any): Promise<{ results: UserProfile[]; count: number }> {
    return apiClient.get('/profiles/', { params });
  }

  async getUserProfile(id: number): Promise<UserProfile> {
    return apiClient.get(`/profiles/${id}/`);
  }

  async updateUserProfile(id: number, data: Partial<UserProfile>): Promise<UserProfile> {
    return apiClient.patch(`/profiles/${id}/`, data);
  }

  async getMyProfile(): Promise<UserProfile> {
    return apiClient.get('/profiles/me/');
  }

  async updateMyProfile(data: Partial<UserProfile>): Promise<UserProfile> {
    return apiClient.put('/profiles/me/', data);
  }
}

export const userService = new UserService();
export type { ChangePasswordRequest, UpdateProfileRequest, User, UserProfile };

