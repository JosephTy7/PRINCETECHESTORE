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
  profile?: any | null;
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

export const initializeAuth = createAsyncThunk(
  "auth/initialize",
  async (_, { rejectWithValue }) => {
    try {
      const accessToken = await AsyncStorage.getItem(ACCESS_TOKEN_KEY);
      const refreshToken = await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
      const userData = await AsyncStorage.getItem(CURRENT_USER_KEY);

      if (accessToken && userData) {
        return {
          accessToken,
          refreshToken,
          user: JSON.parse(userData),
        };
      }

      return null;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to initialize auth");
    }
  },
);

export const login = createAsyncThunk(
  "auth/login",
  async (
    credentials: { email: string; password: string },
    { rejectWithValue },
  ) => {
    try {
      const response = await apiClient.post<{
        access: string;
        refresh: string;
        user: User;
      }>("/login/", credentials);

      if (response.access && response.refresh) {
        await AsyncStorage.setItem(ACCESS_TOKEN_KEY, response.access);
        await AsyncStorage.setItem(REFRESH_TOKEN_KEY, response.refresh);
      } else {
        return rejectWithValue(
          "Login response missing access or refresh token",
        );
      }

      // persist user
      try {
        await AsyncStorage.setItem(
          CURRENT_USER_KEY,
          JSON.stringify(response.user),
        );
      } catch (e) {
        // ignore
      }

      return response;
    } catch (error: any) {
      const err = error as any;
      const msg = err?.message || err?.data?.detail || "Login failed";
      return rejectWithValue(msg);
    }
  },
);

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
      const response = await apiClient.post<{
        access: string;
        refresh: string;
        user: User;
      }>("/register/", data);

      if (response.access && response.refresh) {
        await AsyncStorage.setItem(ACCESS_TOKEN_KEY, response.access);
        await AsyncStorage.setItem(REFRESH_TOKEN_KEY, response.refresh);
      } else {
        return rejectWithValue(
          "Registration response missing access or refresh token",
        );
      }

      try {
        await AsyncStorage.setItem(
          CURRENT_USER_KEY,
          JSON.stringify(response.user),
        );
      } catch (e) {
        // ignore
      }

      return response;
    } catch (error: any) {
      const err = error as any;
      const msg =
        err?.response?.data?.detail || err?.message || "Registration failed";
      return rejectWithValue(msg);
    }
  },
);

export const logout = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      try {
        await apiClient.post("/logout/");
      } catch (e) {
        // ignore
      }
      await AsyncStorage.multiRemove([
        ACCESS_TOKEN_KEY,
        REFRESH_TOKEN_KEY,
        CURRENT_USER_KEY,
      ]);
      return null;
    } catch (error: any) {
      return rejectWithValue(error.message || "Logout failed");
    }
  },
);

export const getCurrentUser = createAsyncThunk(
  "auth/getCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      const user = await apiClient.get<User>("/users/me/");
      try {
        await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
      } catch (e) {
        // ignore
      }
      return user;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to fetch user");
    }
  },
);

export const refreshToken = createAsyncThunk(
  "auth/refreshToken",
  async (_, { rejectWithValue }) => {
    try {
      const refresh = await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
      if (!refresh) return rejectWithValue("No refresh token available");

      const response = await apiClient.post<{
        access: string;
        refresh?: string;
      }>("/refresh/", { refresh });
      await AsyncStorage.setItem(ACCESS_TOKEN_KEY, response.access);
      if (response.refresh)
        await AsyncStorage.setItem(REFRESH_TOKEN_KEY, response.refresh);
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
        }
      })
      .addCase(initializeAuth.rejected, (state) => {
        state.loading = false;
        state.isInitialized = true;
        state.isAuthenticated = false;
      })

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
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
      })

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
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
      })

      .addCase(logout.pending, (state) => {
        state.loading = true;
      })
      .addCase(logout.fulfilled, (state) => {
        state.loading = false;
        state.user = null;
        state.accessToken = null;
        state.refreshToken = null;
        state.isAuthenticated = false;
      })
      .addCase(logout.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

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
      })

      .addCase(refreshToken.fulfilled, (state, action) => {
        state.accessToken = action.payload.access;
        if (action.payload.refresh) state.refreshToken = action.payload.refresh;
      })
      .addCase(refreshToken.rejected, (state, action) => {
        state.error = action.payload as string;
        state.isAuthenticated = false;
      });
  },
});

export const { clearError, setTokens } = authSlice.actions;
export default authSlice.reducer;
