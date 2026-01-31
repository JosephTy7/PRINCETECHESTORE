"use client";

import { ProductCard } from "@/components/product-card";
import { SharedHeader } from "@/components/shared-header";
import { useAuth } from "@/contexts/auth-context";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchProducts } from "@/store/slices/productsSlice";
import { fetchWishlist } from "@/store/slices/wishlistSlice";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function WishlistScreen() {
  const dispatch = useAppDispatch();
  const { user: ctxUser } = useAuth();
  const reduxUser = useAppSelector((s) => s.auth.user);
  const user = reduxUser || ctxUser;
  const wishlistItems = useAppSelector((s) => s.wishlist.items);
  const loading = useAppSelector((s) => s.wishlist.loading);
  const products = useAppSelector((s) => s.products.products);

  useEffect(() => {
    if (user) {
      dispatch(fetchWishlist());
      dispatch(fetchProducts());
    }
  }, [dispatch, user]);

  // Filter products that are in the wishlist
  const wishlistProducts = products.filter(
    (p) => wishlistItems.includes(p.id) || wishlistItems.includes(String(p.id)),
  );

  // Log wishlist data for debugging
  useEffect(() => {
    console.log("[Wishlist] wishlistItems:", wishlistItems);
    console.log("[Wishlist] products count:", products.length);
    console.log("[Wishlist] wishlistProducts:", wishlistProducts);
    console.log("[Wishlist] wishlistProducts.length:", wishlistProducts.length);
  }, [wishlistItems, products, wishlistProducts]);

  if (!user) {
    return (
      <SafeAreaView
        style={styles.emptyContainer}
        edges={["top", "left", "right"]}
      >
        <Ionicons name="heart-outline" size={80} color="#ccc" />
        <Text style={styles.emptyTitle}>Login to view wishlist</Text>
        <Text style={styles.emptySubtitle}>
          Save your favorite items for later
        </Text>
        <TouchableOpacity
          style={styles.shopButton}
          onPress={() => router.push("/(auth)/login")}
        >
          <Text style={styles.shopButtonText}>Login</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
        <SharedHeader title="My Wishlist" showSearch={false} />
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>Loading wishlist...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (wishlistProducts.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
        <SharedHeader title="My Wishlist" showSearch={false} />
        <View style={styles.emptyContainer}>
          <Ionicons name="heart-outline" size={80} color="#ccc" />
          <Text style={styles.emptyTitle}>Your wishlist is empty</Text>
          <Text style={styles.emptySubtitle}>
            Save items you love for later
          </Text>
          <TouchableOpacity
            style={styles.shopButton}
            onPress={() => router.push("/(tabs)")}
          >
            <Text style={styles.shopButtonText}>Start Shopping</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <SharedHeader title="My Wishlist" showSearch={false} />
      <View style={styles.contentWrapper}>
        <View style={styles.headerContent}>
          <Text style={styles.count}>{wishlistProducts.length} items</Text>
        </View>

        <FlatList
          data={wishlistProducts}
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  contentWrapper: {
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
    marginRight: 12,
    marginBottom: 12,
  },
});
