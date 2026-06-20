"use client";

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

const USERS_KEY = "@ecommerce_users";
const CURRENT_USER_KEY = "@ecommerce_current_user";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadUser = async () => {
    try {
      const userData = await AsyncStorage.getItem(CURRENT_USER_KEY);
      if (userData) {
        const raw = JSON.parse(userData);
        // normalize backend (snake_case) user to the camelCase shape used in the app
        const normalized: User = {
          id: raw.id?.toString() ?? (raw.id as string),
          email: raw.email,
          username: raw.username ?? raw.userName ?? "",
          firstName: raw.first_name ?? raw.firstName ?? "",
          lastName: raw.last_name ?? raw.lastName ?? "",
        };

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
      const usersData = await AsyncStorage.getItem(USERS_KEY);
      const users: (User & { password: string })[] = usersData
        ? JSON.parse(usersData)
        : [];

      const foundUser = users.find(
        (u) => u.email === email && u.password === password,
      );

      if (foundUser) {
        const { password: _, ...userWithoutPassword } = foundUser;
        await AsyncStorage.setItem(
          CURRENT_USER_KEY,
          JSON.stringify(userWithoutPassword),
        );
        setUser(userWithoutPassword);
        return { success: true };
      }

      return { success: false, error: "Invalid email or password" };
    } catch (error) {
      return { success: false, error: "Login failed. Please try again." };
    }
  };

  const register = async (data: RegisterData) => {
    try {
      const usersData = await AsyncStorage.getItem(USERS_KEY);
      const users: (User & { password: string })[] = usersData
        ? JSON.parse(usersData)
        : [];

      // Check if user already exists
      if (users.some((u) => u.email === data.email)) {
        return { success: false, error: "Email already registered" };
      }

      if (users.some((u) => u.username === data.username)) {
        return { success: false, error: "Username already taken" };
      }

      const newUser = {
        id: Date.now().toString(),
        email: data.email,
        username: data.username,
        firstName: data.first_name,
        lastName: data.last_name,
        password: data.password,
      };

      users.push(newUser);
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));

      const { password: _, ...userWithoutPassword } = newUser;
      await AsyncStorage.setItem(
        CURRENT_USER_KEY,
        JSON.stringify(userWithoutPassword),
      );
      setUser(userWithoutPassword);

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: "Registration failed. Please try again.",
      };
    }
  };

  const logout = async () => {
    try {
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
