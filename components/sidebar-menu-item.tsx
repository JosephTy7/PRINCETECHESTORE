import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StyleSheet, Text, TouchableOpacity } from "react-native";

interface SidebarMenuItemProps {
  icon: string;
  label: string;
  route?: string | null;
  onPress?: () => void;
}

export function SidebarMenuItem({
  icon,
  label,
  route,
  onPress,
}: SidebarMenuItemProps) {
  const handlePress = () => {
    if (route) {
      router.push(route as any);
    }
    onPress?.();
  };

  return (
    <TouchableOpacity style={styles.item} onPress={handlePress}>
      <Ionicons name={icon as any} size={20} color="#333" />
      <Text style={styles.text}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  text: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
  },
});
