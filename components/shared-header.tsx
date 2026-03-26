"use client";

import { useThemeColor } from "@/hooks/use-theme-color";
import { useAppSelector } from "@/store/hooks";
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
  onSearchChange?: (text: string) => void;
  searchValue?: string;
  headerColor?: string;
  showSearchIcon?: boolean;
  onSearchIconPress?: () => void;
  onSearchClose?: () => void;
}

export function SharedHeader({
  title,
  showSearch = true,
  onSearchChange,
  searchValue = "",
  headerColor,
  showSearchIcon,
  onSearchIconPress,
  onSearchClose,
}: SharedHeaderProps) {
  const cart = useAppSelector((s) => s.cart.cart);
  const totalItems = cart
    ? cart.items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  // always call hooks in same order to satisfy lint rules
  const themeBackground = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  const iconColor = useThemeColor({}, "icon");

  const backgroundColor = headerColor || themeBackground;
  const effectiveTextColor = headerColor ? "#fff" : textColor;
  const effectiveIconColor = headerColor ? "#fff" : iconColor;

  return (
    <View style={[styles.header, { backgroundColor }]}>
      {/* Title or Search */}
      {showSearch ? (
        <View style={styles.searchContainer}>
          <Ionicons
            name="search"
            size={20}
            color="#666"
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search products..."
            value={searchValue}
            onChangeText={onSearchChange}
            autoFocus={showSearch}
            placeholderTextColor="#999"
          />
          {onSearchClose && (
            <TouchableOpacity
              onPress={onSearchClose}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={20} color="#666" />
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: effectiveTextColor }]}>
            {title}
          </Text>
          {showSearchIcon ? (
            <TouchableOpacity onPress={onSearchIconPress}>
              <Ionicons name="search" size={20} color={effectiveIconColor} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={() => router.push("/explore")}>
              <Ionicons name="search" size={20} color={effectiveIconColor} />
            </TouchableOpacity>
          )}
        </View>
      )}

      <TouchableOpacity
        style={styles.cartButton}
        onPress={() => router.push("/cart")}
      >
        <Ionicons name="cart-outline" size={24} color={effectiveIconColor} />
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
  closeButton: {
    padding: 4,
    marginLeft: 4,
  },
  title: {
    flex: 1,
    fontSize: 20,
    fontWeight: "bold",
    color: "#000",
    textAlign: "left",
  },
  titleRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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
});
