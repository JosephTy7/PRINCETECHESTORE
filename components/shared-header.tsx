"use client"

import { View, TouchableOpacity, TextInput, StyleSheet, Text } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { router } from "expo-router"
import { useCart } from "@/contexts/cart-context"

interface SharedHeaderProps {
  title?: string
  showSearch?: boolean
  onSearchChange?: (text: string) => void
  searchValue?: string
}

export function SharedHeader({ title, showSearch = true, onSearchChange, searchValue = "" }: SharedHeaderProps) {
  const { totalItems } = useCart()

  return (
    <View style={styles.header}>
      {/* Back button if not on home */}
      {/* {title && router.canGoBack() && (
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
      )} */}

      {/* Title or Search */}
      {showSearch ? (
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search products..."
            value={searchValue}
            onChangeText={onSearchChange}
            placeholderTextColor="#999"
          />
        </View>
      ) : (
        <Text style={styles.title}>{title}</Text>
      )}

      {/* Cart button */}
      <TouchableOpacity style={styles.cartButton} onPress={() => router.push("/cart")}>
        <Ionicons name="cart-outline" size={24} color="#000" />
        {totalItems > 0 && (
          <View style={styles.cartBadge}>
            <Text style={styles.cartBadgeText}>{totalItems}</Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  )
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
})
