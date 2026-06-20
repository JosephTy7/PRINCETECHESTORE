import {
    DarkTheme,
    DefaultTheme,
    ThemeProvider,
} from "@react-navigation/native";
import { Slot } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AuthProvider } from "@/contexts/auth-context";
import { CartProvider } from "@/contexts/cart-context";
import { MarketplaceProvider } from "@/contexts/marketplace-context";
import { OrdersProvider } from "@/contexts/orders-context";
import { ToastProvider } from "@/contexts/toast-context";
import { WishlistProvider } from "@/contexts/wishlist-context";
import { useColorScheme } from "@/hooks/use-color-scheme";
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
          <AuthProvider>
            <MarketplaceProvider>
              <CartProvider>
                <WishlistProvider>
                  <OrdersProvider>
                    <ThemeProvider
                      value={colorScheme === "dark" ? DarkTheme : DefaultTheme}
                    >
                      <Slot />
                      <StatusBar style="auto" />
                    </ThemeProvider>
                  </OrdersProvider>
                </WishlistProvider>
              </CartProvider>
            </MarketplaceProvider>
          </AuthProvider>
        </ToastProvider>
      </StoreProvider>
    </SafeAreaProvider>
  );
}