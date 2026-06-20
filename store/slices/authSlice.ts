import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { apiClient } from "../../services/api/client";

export interface User {
  id: number | string;
  username?: string;
  email: string;
  first_name?: string | null;
  last_name?: string | null;
  phone_number?: string | null;
  date_of_birth?: string | null;
  is_verified?: boolean;
  created_at?: string;
  updated_at?: string;
  role?: "buyer" | "seller" | "admin";
  status?: "active" | "suspended" | "banned";
  sellerId?: string;
  profile?: {
    bio?: string;
    location?: string;
    website?: string;
  } | null;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
}

const CURRENT_USER_KEY = "@ecommerce_current_user";
const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";

const initialState: AuthState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  loading: false,
  error: null,
  isAuthenticated: false,
  isInitialized: false,
};

// Initialize auth state from stored tokens
export const initializeAuth = createAsyncThunk(
  "auth/initialize",
  async (_, { rejectWithValue }) => {
    try {
      const accessToken = await AsyncStorage.getItem(ACCESS_TOKEN_KEY);
      const refreshToken = await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
      const userData = await AsyncStorage.getItem(CURRENT_USER_KEY);

      console.debug("[AuthSlice] Initializing auth from storage", {
        hasAccessToken: !!accessToken,
        hasRefreshToken: !!refreshToken,
        hasUserData: !!userData,
      });

      if (accessToken && userData) {
        return {
          accessToken,
          refreshToken,
          user: JSON.parse(userData),
        };
      }

      return null;
    } catch (error: any) {
      console.error("[AuthSlice] Failed to initialize auth:", error);
      return rejectWithValue(error.message || "Failed to initialize auth");
    }
  },
);

// Login
export const login = createAsyncThunk(
  "auth/login",
  async (
    credentials: { email: string; password: string },
    { rejectWithValue },
  ) => {
    try {
      console.debug("[AuthSlice] Attempting login with:", credentials.email);
      let response;

      try {
        response = await apiClient.post<{
          access: string;
          refresh: string;
          user: User;
        }>("/login/", credentials);
      } catch (apiError) {
        console.warn("[AuthSlice] API login failed, using mock:", apiError);
        const { mockAuthService } =
          await import("../../services/mock/marketplace-service");
        const mockResult = await mockAuthService.login(
          credentials.email,
          credentials.password,
        );
        response = {
          access: mockResult.access,
          refresh: mockResult.refresh,
          user: {
            id: mockResult.user.id,
            email: mockResult.user.email,
            username: mockResult.user.username,
            first_name: mockResult.user.firstName,
            last_name: mockResult.user.lastName,
            phone_number: null,
            date_of_birth: null,
            is_verified: mockResult.user.verified,
            role: mockResult.user.role,
            status: mockResult.user.status,
            sellerId: mockResult.user.sellerId,
          },
        };
      }

      console.debug("[AuthSlice] Login response received:", {
        hasAccess: !!response.access,
        hasRefresh: !!response.refresh,
        hasUser: !!response.user,
        accessLength: response.access?.length,
        refreshLength: response.refresh?.length,
        responseKeys: Object.keys(response),
      });

      if (response.access && response.refresh) {
        await AsyncStorage.setItem("access_token", response.access);
        await AsyncStorage.setItem("refresh_token", response.refresh);
        console.debug("[AuthSlice] Tokens saved to AsyncStorage");
      } else {
        console.error("[AuthSlice] Login response missing tokens:", response);
        return rejectWithValue(
          "Login response missing access or refresh token",
        );
      }

      return response;
    } catch (error: any) {
      console.error("[AuthSlice] Login error:", error);
      return rejectWithValue(error.message || "Login failed");
    }
  },
);

// Register
export const register = createAsyncThunk(
  "auth/register",
  async (
    data: {
      username: string;
      email: string;
      first_name: string;
      last_name: string;
      password: string;
      password2: string;
    },
    { rejectWithValue },
  ) => {
    try {
      console.debug("[AuthSlice] Attempting registration:", data.email);
      // Try real API first, fall back to mock
      let response;
      try {
        response = await apiClient.post<{
          access: string;
          refresh: string;
          user: User;
        }>("/register/", data);
      } catch (apiError) {
        console.warn(
          "[AuthSlice] API registration failed, using mock:",
          apiError,
        );
        // Use mock service as fallback
        const { mockAuthService } =
          await import("../../services/mock/marketplace-service");
        const mockResult = await mockAuthService.register({
          ...data,
          role: "buyer",
        });
        response = {
          access: mockResult.access,
          refresh: mockResult.refresh,
          user: {
            id: mockResult.user.id,
            email: mockResult.user.email,
            username: mockResult.user.username,
            first_name: mockResult.user.firstName,
            last_name: mockResult.user.lastName,
            role: mockResult.user.role,
            status: mockResult.user.status,
            sellerId: mockResult.user.sellerId,
            phone_number: null,
            date_of_birth: null,
            is_verified: mockResult.user.verified,
          },
        };
      }

      if (response.access && response.refresh) {
        await AsyncStorage.setItem("access_token", response.access);
        await AsyncStorage.setItem("refresh_token", response.refresh);
        console.debug("[AuthSlice] Tokens saved to AsyncStorage");
      } else {
        return rejectWithValue(
          "Registration response missing access or refresh token",
        );
      }

      return response;
    } catch (error: any) {
      console.error("Registration error:", error);
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.response?.data?.detail ||
        error.message ||
        "Registration failed";
      return rejectWithValue(errorMessage);
    }
  },
);

// Logout
export const logout = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      try {
        await apiClient.post("/logout/");
      } catch (apiError) {
        console.warn(
          "[AuthSlice] API logout failed, falling back to local logout:",
          apiError,
        );
      }

      await AsyncStorage.multiRemove([
        ACCESS_TOKEN_KEY,
        REFRESH_TOKEN_KEY,
        CURRENT_USER_KEY,
      ]);
      return null;
    } catch (error: any) {
      try {
        await AsyncStorage.multiRemove([
          ACCESS_TOKEN_KEY,
          REFRESH_TOKEN_KEY,
          CURRENT_USER_KEY,
        ]);
      } catch (_cleanupError) {
        // ignore cleanup errors
      }
      return rejectWithValue(error.message || "Logout failed");
    }
  },
);

// Get current user
export const getCurrentUser = createAsyncThunk(
  "auth/getCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      const user = await apiClient.get<User>("/users/me/");
      return user;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to fetch user");
    }
  },
);

// Refresh token
export const refreshToken = createAsyncThunk(
  "auth/refreshToken",
  async (_, { rejectWithValue }) => {
    try {
      const refresh = await AsyncStorage.getItem("refresh_token");
      if (!refresh) {
        return rejectWithValue("No refresh token available");
      }

      const response = await apiClient.post<{
        access: string;
        refresh?: string;
      }>("/refresh/", { refresh });

      await AsyncStorage.setItem("access_token", response.access);
      if (response.refresh) {
        await AsyncStorage.setItem("refresh_token", response.refresh);
      }

      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || "Token refresh failed");
    }
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setTokens: (
      state,
      action: PayloadAction<{ access: string; refresh: string }>,
    ) => {
      state.accessToken = action.payload.access;
      state.refreshToken = action.payload.refresh;
    },
  },
  extraReducers: (builder) => {
    // Initialize auth
    builder
      .addCase(initializeAuth.pending, (state) => {
        state.loading = true;
      })
      .addCase(initializeAuth.fulfilled, (state, action) => {
        state.loading = false;
        state.isInitialized = true;
        if (action.payload) {
          state.user = action.payload.user;
          state.accessToken = action.payload.accessToken;
          state.refreshToken = action.payload.refreshToken;
          state.isAuthenticated = true;
          console.debug("[AuthSlice] Auth initialized with user data");
        } else {
          console.debug(
            "[AuthSlice] Auth initialized without user data (not logged in)",
          );
        }
      })
      .addCase(initializeAuth.rejected, (state) => {
        state.loading = false;
        state.isInitialized = true;
        state.isAuthenticated = false;
        console.debug("[AuthSlice] Auth initialization rejected");
      });

    // Login
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.access;
        state.refreshToken = action.payload.refresh;
        state.isAuthenticated = true;
        // persist user for context-based auth and reloads
        try {
          AsyncStorage.setItem(
            CURRENT_USER_KEY,
            JSON.stringify(action.payload.user),
          );
        } catch (e) {
          // ignore
        }
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
      });

    // Register
    builder
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.access;
        state.refreshToken = action.payload.refresh;
        state.isAuthenticated = true;
        try {
          AsyncStorage.setItem(
            CURRENT_USER_KEY,
            JSON.stringify(action.payload.user),
          );
        } catch (e) {
          // ignore
        }
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
      });

    // Logout
    builder
      .addCase(logout.pending, (state) => {
        state.loading = true;
      })
      .addCase(logout.fulfilled, (state) => {
        state.loading = false;
        state.user = null;
        state.accessToken = null;
        state.refreshToken = null;
        state.isAuthenticated = false;
        try {
          AsyncStorage.removeItem(CURRENT_USER_KEY);
        } catch (e) {
          // ignore
        }
      })
      .addCase(logout.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.user = null;
        state.accessToken = null;
        state.refreshToken = null;
        state.isAuthenticated = false;
      });

    // Get current user
    builder
      .addCase(getCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(getCurrentUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
      });

    // Refresh token
    builder
      .addCase(refreshToken.fulfilled, (state, action) => {
        state.accessToken = action.payload.access;
        if (action.payload.refresh) {
          state.refreshToken = action.payload.refresh;
        }
      })
      .addCase(refreshToken.rejected, (state, action) => {
        state.error = action.payload as string;
        state.isAuthenticated = false;
      });
  },
});

export const { clearError, setTokens } = authSlice.actions;
export default authSlice.reducer;
