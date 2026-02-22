"use client";

import { useCart } from "@/contexts/cart-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

interface SharedHeaderProps {
  title?: string;
  showSearch?: boolean;
  showSearchIcon?: boolean;
  onSearchChange?: (text: string) => void;
  searchValue?: string;
  headerColor?: string;
  onSearchIconPress?: () => void;
}

export function SharedHeader({
  title,
  showSearch = true,
  showSearchIcon = false,
  onSearchChange,
  searchValue = "",
  headerColor = "#fff",
  onSearchIconPress,
}: SharedHeaderProps) {
  const { totalItems } = useCart();

  // determine if header is dark to pick contrasting text/icon color
  const hex = (headerColor || "").replace("#", "");
  let isDark = false;
  if (hex.length === 6) {
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    isDark = luminance < 0.6;
  }
  const iconColor = isDark ? "#fff" : "#000";
  const textColor = isDark ? "#fff" : "#000";

  return (
    <View style={[styles.header, { backgroundColor: headerColor }]}>
      {/* Title or Search */}
      {showSearch ? (
        <View
          style={[
            styles.searchContainer,
            { backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "#f5f5f5" },
          ]}
        >
          <Ionicons
            name="search"
            size={20}
            color={iconColor}
            style={styles.searchIcon}
          />
          <TextInput
            style={[styles.searchInput, { color: textColor }]}
            placeholder="Search products..."
            value={searchValue}
            onChangeText={onSearchChange}
            autoFocus={showSearch}
            placeholderTextColor={isDark ? "rgba(255,255,255,0.75)" : "#999"}
          />
        </View>
      ) : (
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: textColor }]}>{title}</Text>
          {showSearchIcon && (
            <TouchableOpacity
              onPress={() => {
                if (onSearchIconPress) return onSearchIconPress();
                router.push("/explore");
              }}
            >
              <Ionicons name="search" size={20} color={iconColor} />
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Cart button */}
      <TouchableOpacity
        style={styles.cartButton}
        onPress={() => router.push("/cart")}
      >
        <Ionicons name="cart-outline" size={24} color={iconColor} />
        {totalItems > 0 && (
          <View style={styles.cartBadge}>
            <Text style={styles.cartBadgeText}>{totalItems}</Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    gap: 12,
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
    color: "#000",
  },
  title: {
    flex: 1,
    fontSize: 20,
    fontWeight: "bold",
    color: "#000",
  },
  cartButton: {
    position: "relative",
    padding: 8,
  },
  cartBadge: {
    position: "absolute",
    top: 4,
    right: 4,
    backgroundColor: "#ff0000",
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
  },
  cartBadgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
  },
  titleRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
});
