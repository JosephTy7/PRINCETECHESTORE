import { Stack } from "expo-router";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Colors } from "@/constants/theme";

export default function AdminLayout() {
  const colorScheme = useColorScheme();

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: Colors[colorScheme ?? "light"].background,
        },
        headerTintColor: Colors[colorScheme ?? "light"].text,
        headerTitleStyle: { fontWeight: "600" },
        headerShown: false,
      }}
    >
      <Stack.Screen name="index" options={{ title: "Admin Dashboard" }} />
      <Stack.Screen name="merchants" options={{ title: "Merchant Management" }} />
      <Stack.Screen name="products" options={{ title: "Product Moderation" }} />
      <Stack.Screen name="users" options={{ title: "User Management" }} />
    </Stack>
  );
}