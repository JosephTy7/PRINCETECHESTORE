"use client";

import { ProductCard } from "@/components/product-card";
import { SharedHeader } from "@/components/shared-header";
import { useAuth } from "@/contexts/auth-context";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchProducts } from "@/store/slices/productsSlice";
import { fetchWishlist } from "@/store/slices/wishlistSlice";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useCallback, useEffect } from "react";
import {
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function WishlistScreen() {
  const dispatch = useAppDispatch();
  const { user: ctxUser } = useAuth();
  const reduxUser = useAppSelector((s) => s.auth.user);
  const authInitialized = useAppSelector((s) => s.auth.isInitialized);
  const user = reduxUser || ctxUser;
  const wishlistItems = useAppSelector((s) => s.wishlist.items);
  const loading = useAppSelector((s) => s.wishlist.loading);
  const products = useAppSelector((s) => s.products.products);

  // responsive grid calculations (mirror explore screen)
  const { width } = useWindowDimensions();
  const numColumns = Math.max(1, Math.min(4, Math.floor(width / 180)));
  const COLUMN_WIDTH = (width - 16 * (numColumns + 1)) / numColumns;

  // stable render callbacks to avoid re-renders on parent updates
  const renderItem = useCallback(
    ({ item }) => (
      <View style={[styles.productWrapper, { width: COLUMN_WIDTH }]}>
        <ProductCard product={item} />
      </View>
    ),
    [COLUMN_WIDTH],
  );

  const keyExtractor = useCallback((item) => item.id.toString(), []);

  const getItemLayout = useCallback(
    (_data, index) => ({
      length: COLUMN_WIDTH + 16,
      offset: (COLUMN_WIDTH + 16) * index,
      index,
    }),
    [COLUMN_WIDTH],
  );

  useEffect(() => {
    // Only fetch wishlist after auth is initialized and user is authenticated
    if (authInitialized && user) {
      console.debug(
        "[WishlistScreen] Auth initialized and user present, fetching wishlist",
      );
      dispatch(fetchWishlist());
      dispatch(fetchProducts());
    }
  }, [dispatch, user, authInitialized]);

  // Filter products that are in the wishlist
  const wishlistProducts = products.filter(
    (p) => wishlistItems.includes(p.id) || wishlistItems.includes(String(p.id)),
  );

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
          keyExtractor={keyExtractor}
          numColumns={numColumns}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          renderItem={renderItem}
          getItemLayout={getItemLayout}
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
    // width is calculated dynamically depending on screen size
    marginBottom: 16,
  },
});
