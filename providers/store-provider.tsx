import { store } from "@/store";
import { initializeAuth } from "@/store/slices/authSlice";
import React, { useEffect } from "react";
import { Provider } from "react-redux";

interface StoreProviderProps {
  children: React.ReactNode;
}

export function StoreProvider({ children }: StoreProviderProps) {
  useEffect(() => {
    // Initialize auth state from stored tokens on app start
    store.dispatch(initializeAuth());
  }, []);

  return <Provider store={store}>{children}</Provider>;
}
