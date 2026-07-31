import {
    DarkTheme,
    DefaultTheme,
    ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { CartProvider } from "@/contexts/cart-context";
import { OrdersProvider } from "@/contexts/orders-context";
import { ToastProvider } from "@/contexts/toast-context";
import { WishlistProvider } from "@/contexts/wishlist-context";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { AppDrawerProvider } from "@/components/app-drawer";
import { StoreProvider } from "@/providers/store-provider";

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <SafeAreaProvider>
      <StoreProvider>
        <ToastProvider>
          <CartProvider>
            <WishlistProvider>
              <OrdersProvider>
                <ThemeProvider
                  value={colorScheme === "dark" ? DarkTheme : DefaultTheme}
                >
                  <AppDrawerProvider>
                    <Stack
                      screenOptions={{
                        headerShown: false,
                        contentStyle: { backgroundColor: "#fff" },
                      }}
                    >
                      <Stack.Screen
                        name="modal"
                        options={{ presentation: "modal" }}
                      />
                    </Stack>
                  </AppDrawerProvider>
                  <StatusBar style="auto" />
                </ThemeProvider>
              </OrdersProvider>
            </WishlistProvider>
          </CartProvider>
        </ToastProvider>
      </StoreProvider>
    </SafeAreaProvider>
  );
}
