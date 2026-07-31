import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { clearError, login, logout, register } from "@/store/slices/authSlice";
import { useCallback } from "react";

export function useAuth() {
  const dispatch = useAppDispatch();
  const { user, loading, error, isAuthenticated, isInitialized } =
    useAppSelector((state) => state.auth);

  const loginUser = useCallback(
    async (email: string, password: string) => {
      try {
        await dispatch(login({ email, password })).unwrap();
        return { success: true };
      } catch (err: any) {
        return {
          success: false,
          error: err?.message || "Login failed",
        };
      }
    },
    [dispatch],
  );

  const registerUser = useCallback(
    async (data: {
      username: string;
      email: string;
      first_name: string;
      last_name: string;
      password: string;
      password2: string;
    }) => {
      try {
        await dispatch(register(data)).unwrap();
        return { success: true };
      } catch (err: any) {
        return {
          success: false,
          error: err?.message || "Registration failed",
        };
      }
    },
    [dispatch],
  );

  const logoutUser = useCallback(async () => {
    await dispatch(logout()).unwrap();
  }, [dispatch]);

  return {
    user,
    isLoading: loading,
    isAuthenticated,
    isInitialized,
    error,
    login: loginUser,
    register: registerUser,
    logout: logoutUser,
    clearError: () => dispatch(clearError()),
  };
}
