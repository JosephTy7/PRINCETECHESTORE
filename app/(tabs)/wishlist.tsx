"use client"

import { View, Text, FlatList, StyleSheet, TouchableOpacity } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { router } from "expo-router"
import { ProductCard } from "@/components/product-card"
import { useWishlist } from "@/contexts/wishlist-context"
import { useAuth } from "@/contexts/auth-context"
import { SharedHeader } from "@/components/shared-header"

export default function WishlistScreen() {
  const { items } = useWishlist()
  const { user } = useAuth()

  if (!user) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="heart-outline" size={80} color="#ccc" />
        <Text style={styles.emptyTitle}>Login to view wishlist</Text>
        <Text style={styles.emptySubtitle}>Save your favorite items for later</Text>
        <TouchableOpacity style={styles.shopButton} onPress={() => router.push("/(auth)/login")}>
          <Text style={styles.shopButtonText}>Login</Text>
        </TouchableOpacity>
      </View>
    )
  }

  if (items.length === 0) {
    return (
      <>
        <SharedHeader title="My Wishlist" showSearch={false} />
        <View style={styles.emptyContainer}>
          <Ionicons name="heart-outline" size={80} color="#ccc" />
          <Text style={styles.emptyTitle}>Your wishlist is empty</Text>
          <Text style={styles.emptySubtitle}>Save items you love for later</Text>
          <TouchableOpacity style={styles.shopButton} onPress={() => router.push("/(tabs)")}>
            <Text style={styles.shopButtonText}>Start Shopping</Text>
          </TouchableOpacity>
        </View>
      </>
    )
  }

  return (
    <>
      <SharedHeader title="My Wishlist" showSearch={false} />
      <View style={styles.container}>
        <View style={styles.headerContent}>
          <Text style={styles.count}>{items.length} items</Text>
        </View>

        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          numColumns={3}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={styles.productWrapper}>
              <ProductCard product={item} />
            </View>
          )}
        />
      </View>
    </>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#f8f8f8",
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#000",
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 8,
    marginBottom: 24,
    textAlign: "center",
  },
  shopButton: {
    backgroundColor: "#000",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  shopButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  headerContent: {
    padding: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  count: {
    fontSize: 14,
    color: "#666",
  },
  content: {
    padding: 16,
  },
  row: {
    justifyContent: "space-between",
    marginBottom: 16,
  },
  productWrapper: {
    width: (375 - 48) / 3,
  },
})
