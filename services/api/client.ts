import { logger } from "@/lib/logger";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios, { AxiosError, AxiosInstance } from "axios";
import Constants from "expo-constants";

// Resolve API base URL from multiple sources: runtime env, expo config extra, or sensible local default.
const envUrl = process.env.EXPO_PUBLIC_API_URL;
const expoExtraUrl =
  (Constants.expoConfig &&
    (Constants.expoConfig.extra as any)?.EXPO_PUBLIC_API_URL) ||
  (Constants.manifest &&
    (Constants.manifest.extra as any)?.EXPO_PUBLIC_API_URL);
const DEFAULT_LOCAL = "https://princetechinn.com/api/test/v1/";

const API_BASE_URL = envUrl || expoExtraUrl || DEFAULT_LOCAL;

logger.log("[ApiClient] Using API base URL:", API_BASE_URL);

interface ApiError {
  message: string;
  status: number;
  data?: any;
}

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Request interceptor to add auth token
    this.client.interceptors.request.use(
      async (config) => {
        try {
          const token = await AsyncStorage.getItem("access_token");
          // ensure headers object exists before assigning
          config.headers = config.headers || {};
          if (token) {
            config.headers.Authorization = `Bearer ${token}`;
            // also set default for subsequent requests
            this.client.defaults.headers.common.Authorization = `Bearer ${token}`;
            logger.debug(
              "[ApiClient] Attached access token to request:",
              config.url,
            );
          } else {
            logger.warn(
              "[ApiClient] No access token available for request to",
              config.url,
            );
          }
        } catch (error) {
          logger.error("Error retrieving token:", error);
        }
        return config;
      },
      (error) => Promise.reject(error),
    );

    // Response interceptor to handle token refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest: any = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const refreshToken = await AsyncStorage.getItem("refresh_token");
            if (refreshToken) {
              const response = await axios.post(`${API_BASE_URL}refresh/`, {
                refresh: refreshToken,
              });

              await AsyncStorage.setItem("access_token", response.data.access);
              this.client.defaults.headers.common.Authorization = `Bearer ${response.data.access}`;
              logger.debug("[ApiClient] Token refreshed successfully");

              return this.client(originalRequest);
            } else {
            logger.warn(
              "[ApiClient] No refresh token available, clearing auth",
            );
              await AsyncStorage.removeItem("access_token");
              await AsyncStorage.removeItem("refresh_token");
            }
          } catch (refreshError) {
            logger.error("[ApiClient] Token refresh failed:", refreshError);
            await AsyncStorage.removeItem("access_token");
            await AsyncStorage.removeItem("refresh_token");
          }
        }

        return Promise.reject(error);
      },
    );
  }

  async request<T = any>(
    method: string,
    url: string,
    data?: any,
    config?: any,
  ): Promise<T> {
    try {
      const response = await this.client.request<T>({
        method,
        url,
        data,
        ...config,
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  private handleError(error: any): ApiError {
    if (error.response) {
      const errorData = error.response.data;
      // Log detailed error for debugging
      logger.error("[ApiClient Error]", {
        status: error.response.status,
        url: error.config?.url,
        method: error.config?.method,
        data: errorData,
      });
      return {
        message: errorData?.detail || errorData?.message || error.message,
        status: error.response.status,
        data: errorData,
      };
    } else if (error.request) {
      return {
        message: "No response from server",
        status: 0,
      };
    }
    return {
      message: error.message || "An error occurred",
      status: 0,
    };
  }

  get<T = any>(url: string, config?: any): Promise<T> {
    return this.request("GET", url, undefined, config);
  }

  post<T = any>(url: string, data?: any, config?: any): Promise<T> {
    return this.request("POST", url, data, config);
  }

  put<T = any>(url: string, data?: any, config?: any): Promise<T> {
    return this.request("PUT", url, data, config);
  }

  patch<T = any>(url: string, data?: any, config?: any): Promise<T> {
    return this.request("PATCH", url, data, config);
  }

  delete<T = any>(url: string, config?: any): Promise<T> {
    return this.request("DELETE", url, undefined, config);
  }
}

export const apiClient = new ApiClient();
export type { ApiError };
