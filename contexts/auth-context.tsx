"use client";

import { authService } from "@/services/api/auth";
import { userService } from "@/services/api/users";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type React from "react";
import { createContext, useContext, useEffect, useState } from "react";

interface User {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (
    email: string,
    password: string,
  ) => Promise<{ success: boolean; error?: string }>;
  register: (
    data: RegisterData,
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  reloadUser: () => Promise<void>;
}

interface RegisterData {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  password: string;
  password2: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const CURRENT_USER_KEY = "@ecommerce_current_user";

function normalizeUser(raw: any): User {
  return {
    id: raw?.id?.toString() ?? "",
    email: raw?.email ?? "",
    username: raw?.username ?? raw?.userName ?? "",
    firstName: raw?.first_name ?? raw?.firstName ?? "",
    lastName: raw?.last_name ?? raw?.lastName ?? "",
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadUser = async () => {
    try {
      const userData = await AsyncStorage.getItem(CURRENT_USER_KEY);
      if (userData) {
        setUser(normalizeUser(JSON.parse(userData)));
      }

      const accessToken = await AsyncStorage.getItem("access_token");
      if (accessToken && !userData) {
        const remoteUser = await userService.getCurrentUser();
        const normalized = normalizeUser(remoteUser);
        await AsyncStorage.setItem(
          CURRENT_USER_KEY,
          JSON.stringify(normalized),
        );
        setUser(normalized);
      }
    } catch (error) {
      console.error("Failed to load user:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  const reloadUser = async () => {
    await loadUser();
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await authService.login({ email, password });
      const normalizedUser = normalizeUser(response.user);

      await AsyncStorage.setItem("access_token", response.access);
      await AsyncStorage.setItem("refresh_token", response.refresh);
      await AsyncStorage.setItem(
        CURRENT_USER_KEY,
        JSON.stringify(normalizedUser),
      );
      setUser(normalizedUser);

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error:
          error?.message ||
          error?.data?.detail ||
          "Login failed. Please try again.",
      };
    }
  };

  const register = async (data: RegisterData) => {
    try {
      const response = await authService.register(data);
      const normalizedUser = normalizeUser(response.user);

      await AsyncStorage.setItem("access_token", response.access);
      await AsyncStorage.setItem("refresh_token", response.refresh);
      await AsyncStorage.setItem(
        CURRENT_USER_KEY,
        JSON.stringify(normalizedUser),
      );
      setUser(normalizedUser);

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error:
          error?.message ||
          error?.data?.detail ||
          "Registration failed. Please try again.",
      };
    }
  };

  const logout = async () => {
    try {
      await authService.logout().catch(() => undefined);
      await AsyncStorage.multiRemove([
        CURRENT_USER_KEY,
        "access_token",
        "refresh_token",
      ]);
      setUser(null);
    } catch (error) {
      console.error("Failed to logout:", error);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, isLoading, login, register, logout, reloadUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
