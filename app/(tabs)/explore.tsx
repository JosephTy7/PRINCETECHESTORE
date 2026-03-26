"use client";

import { BrandTag } from "@/components/brand-tag";
import { ProductCard } from "@/components/product-card";
import { SidebarMenuItem } from "@/components/sidebar-menu-item";
import { SuggestionTag } from "@/components/suggestion-tag";
import { ToastDisplay } from "@/components/toast-display";
import {
    SIDEBAR_MENU_ITEMS,
    SUGGESTED_ACCESSORIES,
    SUGGESTED_BRANDS,
} from "@/constants/explore";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { Product as StoreProduct } from "@/store/slices/productsSlice";
import { fetchProducts } from "@/store/slices/productsSlice";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Animated,
    FlatList,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    useWindowDimensions,
} from "react-native";

// note: we calculate column width and count inside component using
// `useWindowDimensions` so it updates on orientation changes.

export default function ProductsScreen() {
  // query params & state
  const { category, promo } = useLocalSearchParams<{
    category: string;
    promo: string;
  }>();
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // redux hooks
  const router = useRouter();
  const dispatch = useAppDispatch();
  const products = useAppSelector((s) => s.products.products);
  const cart = useAppSelector((s) => s.cart.cart);
  const totalItems =
    cart?.items?.reduce((sum, it) => sum + (it.quantity || 0), 0) ?? 0;

  // responsive grid calculations
  const { width } = useWindowDimensions();
  const numColumns = Math.max(1, Math.min(2, Math.floor(width / 180)));
  const COLUMN_WIDTH = (width - 16 * (numColumns + 1)) / numColumns;

  useEffect(() => {
    dispatch(fetchProducts({ page: 1 }));
  }, [dispatch]);

  // stable callbacks to avoid re-creating renderItem on every render
  const renderItem = useCallback(
    ({ item }: { item: StoreProduct }) => (
      <View
        style={[
          styles.productWrapper,
          { width: COLUMN_WIDTH, maxWidth: COLUMN_WIDTH },
        ]}
      >
        <ProductCard product={item} />
      </View>
    ),
    [COLUMN_WIDTH],
  );

  const keyExtractor = useCallback(
    (item: StoreProduct) => item.id.toString(),
    [],
  );

  const getItemLayout = useCallback(
    (_data: ArrayLike<StoreProduct> | null | undefined, index: number) => ({
      length: COLUMN_WIDTH + 16, // approximate item height including margin
      offset: (COLUMN_WIDTH + 16) * index,
      index,
    }),
    [COLUMN_WIDTH],
  );

  /**
   * Filter products based on search query, category, and promo
   * Enhanced with case-insensitive search and multiple filter support
   */
  const filteredProducts = useMemo(() => {
    if (!products) return [];

    return products.filter((product) => {
      const queryLower = searchQuery.toLowerCase();
      const nameLower = product.name.toLowerCase();
      const descLower = product.description?.toLowerCase() || "";

      // Search across name and description
      const matchesSearch =
        !searchQuery ||
        nameLower.includes(queryLower) ||
        descLower.includes(queryLower);

      // Filter by category
      const matchesCategory = !category || product.category === category;

      // Filter by promo (can be extended with actual promo logic)
      // Note: promo filtering can be added once promo property is available
      const matchesPromo = !promo || true; // For now, show all products for promo

      return matchesSearch && matchesCategory && matchesPromo;
    });
  }, [products, searchQuery, category, promo]);

  return (
    <View style={styles.container}>
      <ToastDisplay />

      {/* Compact Header with Cart Badge */}
      <View style={styles.compactHeader}>
        <Text style={styles.compactHeaderTitle}>Explore</Text>
        <TouchableOpacity
          style={styles.compactCartButton}
          onPress={() => router.push("/cart")}
          activeOpacity={0.7}
        >
          <Ionicons name="cart" size={22} color="#1a1a1a" />
          {totalItems > 0 && (
            <View style={styles.compactCartBadge}>
              <Text style={styles.compactCartBadgeText}>
                {totalItems > 99 ? "99+" : totalItems}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Accessories Section - Moved Up */}
      <View style={styles.accessoriesContainer}>
        <Text style={styles.accessoriesTitle}>Accessories:</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.accessoriesContent}
        >
          {SUGGESTED_ACCESSORIES.map((item) => (
            <SuggestionTag
              key={item.id}
              {...item}
              onPress={setSearchQuery}
              variant="accessory"
            />
          ))}
        </ScrollView>
      </View>

      {/* Popular Brands Section */}
      <View style={styles.brandsContainer}>
        <Text style={styles.brandsTitle}>Popular Brands:</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.brandsContent}
        >
          {SUGGESTED_BRANDS.map((brand) => (
            <BrandTag
              key={brand.id}
              name={brand.name}
              onPress={setSearchQuery}
            />
          ))}
        </ScrollView>
      </View>

      {/* View All Products Button */}
      <View style={styles.viewAllButtonContainer}>
        <TouchableOpacity
          style={styles.viewAllButton}
          onPress={() => {
            // clear search query and navigate to base explore route to drop any
            // category/promo params so that all products show
            setSearchQuery("");
            router.replace("/explore");
          }}
          activeOpacity={0.8}
        >
          <Ionicons name="grid" size={18} color="#fff" />
          <Text style={styles.viewAllButtonText}>View All Products</Text>
        </TouchableOpacity>
      </View>

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <View
          style={styles.sidebarOverlay}
          onTouchEnd={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Menu */}
      <Animated.View
        style={[styles.sidebar, { display: sidebarOpen ? "flex" : "none" }]}
      >
        <View style={styles.sidebarHeader}>
          <Text style={styles.sidebarTitle}>Menu</Text>
          <TouchableOpacity onPress={() => setSidebarOpen(false)}>
            <Ionicons name="close" size={24} color="#000" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.sidebarContent}>
          {SIDEBAR_MENU_ITEMS.map((item) => (
            <SidebarMenuItem
              key={item.id}
              icon={item.icon}
              label={item.label}
              route={item.route}
              onPress={() => setSidebarOpen(false)}
            />
          ))}
        </ScrollView>
      </Animated.View>

      {/* Products List */}
      <FlatList<StoreProduct>
        data={filteredProducts}
        keyExtractor={keyExtractor}
        numColumns={numColumns}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.headerContent}>
            <Text style={styles.title}>{category || "All Products"}</Text>
            <Text style={styles.resultCount}>
              {filteredProducts.length} products
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="search" size={48} color="#ccc" />
            <Text style={styles.emptyText}>No products found</Text>
          </View>
        }
        renderItem={renderItem}
        getItemLayout={getItemLayout}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  /* ===== Layout ===== */
  container: {
    flex: 1,
    backgroundColor: "#FAFAFA",
  },

  /* ===== Compact Header ===== */
  compactHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#FFF3E0",
    borderBottomWidth: 1,
    borderBottomColor: "#FFE0B2",
  },
  compactHeaderTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#E65100",
  },
  compactCartButton: {
    position: "relative",
    padding: 6,
  },
  compactCartBadge: {
    position: "absolute",
    top: 0,
    right: 0,
    backgroundColor: "#ff0000",
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 3,
  },
  compactCartBadgeText: {
    color: "#fff",
    fontSize: 9,
    fontWeight: "bold",
  },

  /* ===== Accessories Section ===== */
  accessoriesContainer: {
    backgroundColor: "#E3F2FD",
    borderBottomWidth: 1,
    borderBottomColor: "#BBDEFB",
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 0,
  },
  accessoriesTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1565C0",
    marginBottom: 12,
  },
  accessoriesContent: {
    paddingVertical: 4,
    gap: 10,
    paddingRight: 16,
  },

  /* ===== Popular Brands Section ===== */
  brandsContainer: {
    backgroundColor: "#E8F5E9",
    paddingHorizontal: 0,
    paddingVertical: 12,
    marginBottom: 0,
    borderBottomWidth: 1,
    borderBottomColor: "#C8E6C9",
  },
  brandsTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#2E7D32",
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  brandsContent: {
    paddingHorizontal: 16,
    paddingRight: 20,
    gap: 10,
    paddingVertical: 4,
  },

  /* ===== View All Button ===== */
  viewAllButtonContainer: {
    paddingHorizontal: 16,
    marginVertical: 12,
  },
  viewAllButton: {
    backgroundColor: "#FF6B6B",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    gap: 8,
    shadowColor: "#FF6B6B",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  viewAllButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 0.3,
  },

  /* ===== Sidebar ===== */
  sidebarOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    zIndex: 999,
  },
  sidebar: {
    position: "absolute",
    top: 0,
    right: 0,
    width: "70%",
    maxWidth: 280,
    height: "100%",
    backgroundColor: "#F3E5F5",
    shadowColor: "#000",
    shadowOffset: { width: -2, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
    zIndex: 1000,
  },
  sidebarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#CE93D8",
    backgroundColor: "#E1BEE7",
  },
  sidebarTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#4A148C",
  },
  sidebarContent: {
    flex: 1,
    paddingVertical: 8,
  },

  /* ===== Products List ===== */
  content: {
    padding: 8,
    paddingTop: 16,
  },
  headerContent: {
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FF6B6B",
    marginBottom: 4,
  },
  resultCount: {
    fontSize: 14,
    color: "#666",
  },
  row: {
    gap: 12,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  productWrapper: {
    flex: 1,
    // width/maxWidth set inline to respect dynamic calculations
  },

  /* ===== Empty State ===== */
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 64,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 16,
    color: "#999",
  },
});
