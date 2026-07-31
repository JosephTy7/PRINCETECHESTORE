"use client";

import { AppHeader } from "@/components/app-header";
import { BrandTag } from "@/components/brand-tag";
import { PageSkeleton } from "@/components/page-skeleton";
import { ProductCard } from "@/components/product-card";
import { SuggestionTag } from "@/components/suggestion-tag";
import { ToastDisplay } from "@/components/toast-display";
import {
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
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProductsScreen() {
  const { category, promo } = useLocalSearchParams<{
    category: string;
    promo: string;
  }>();
  const [searchQuery, setSearchQuery] = useState("");

  const router = useRouter();
  const dispatch = useAppDispatch();
  const { products, loading } = useAppSelector((s) => s.products);

  useEffect(() => {
    dispatch(fetchProducts({ page: 1 }));
  }, [dispatch]);

  const allCategories = useMemo(() => {
    if (!products) return [];
    const cats = Array.from(
      new Set(products.map((p) => p.category).filter(Boolean)),
    ) as string[];
    return cats;
  }, [products]);

  const categoryData = useMemo(() => {
    if (!products) return [];
    return allCategories.map((cat) => ({
      category: cat,
      products: products.filter((p) => p.category === cat),
    }));
  }, [products, allCategories]);

  const filteredProducts = useMemo(() => {
    if (!products) return [];
    return products.filter((product) => {
      const q = searchQuery.toLowerCase();
      const nameLower = product.name.toLowerCase();
      const descLower = (product.description || "").toLowerCase();
      const matchesSearch =
        !searchQuery || nameLower.includes(q) || descLower.includes(q);
      const matchesCategory = !category || product.category === category;
      const matchesPromo = !promo || true;
      return matchesSearch && matchesCategory && matchesPromo;
    });
  }, [products, searchQuery, category, promo]);

  const showCarousels = !searchQuery && !category && !promo;

  if (loading && (!products || products.length === 0)) {
    return (
      <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
        <AppHeader showSearch={false} />
        <PageSkeleton />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <AppHeader
        showSearch
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
      <ToastDisplay />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {showCarousels ? (
          <>
            {/* Suggestions */}
            <View style={styles.suggestionSection}>
              <Text style={styles.suggestionTitle}>Accessories</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.suggestionScroll}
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

            <View style={styles.suggestionSection}>
              <Text style={styles.suggestionTitle}>Popular Brands</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.suggestionScroll}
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

            <View style={styles.suggestionSection}>
              <Text style={styles.suggestionTitle}>Categories</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.suggestionScroll}
              >
                {allCategories.map((cat) => (
                  <SuggestionTag
                    key={cat}
                    id={cat}
                    name={cat}
                    icon="pricetag"
                    onPress={setSearchQuery}
                    variant="accessory"
                  />
                ))}
              </ScrollView>
            </View>

            <View style={styles.suggestionSection}>
              <Text style={styles.suggestionTitle}>Price Range</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.suggestionScroll}
              >
                {[
                  { id: "budget", name: "Budget", icon: "wallet" },
                  { id: "mid", name: "Mid-range", icon: "cash" },
                  { id: "premium", name: "Premium", icon: "diamond" },
                ].map((item) => (
                  <SuggestionTag
                    key={item.id}
                    {...item}
                    onPress={setSearchQuery}
                    variant="accessory"
                  />
                ))}
              </ScrollView>
            </View>

            {/* Category Carousels */}
            {categoryData.map(({ category: cat, products: prods }) => (
              <View key={cat} style={styles.catSection}>
                <View style={styles.catHeader}>
                  <Text style={styles.catTitle}>{cat}</Text>
                  <TouchableOpacity
                    onPress={() => setSearchQuery(cat)}
                  >
                    <Text style={styles.catSeeAll}>See all</Text>
                  </TouchableOpacity>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.carouselScroll}
                >
                  {prods.map((p: any) => (
                    <View key={p.id} style={styles.carouselCard}>
                    <ProductCard product={p as any} />
                    </View>
                  ))}
                </ScrollView>
              </View>
            ))}
          </>
        ) : (
          <>
            {/* Filtered results header */}
            <View style={styles.resultHeader}>
              <View>
                <Text style={styles.resultTitle}>
                  {searchQuery ? `"${searchQuery}"` : category || "All Products"}
                </Text>
                <Text style={styles.resultCount}>
                  {filteredProducts.length} product
                  {filteredProducts.length !== 1 ? "s" : ""}
                </Text>
              </View>
            </View>

            {filteredProducts.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="search-outline" size={48} color="#D1D5DB" />
                <Text style={styles.emptyTitle}>Nothing found</Text>
                <Text style={styles.emptySubtitle}>
                  Try a different search or browse categories.
                </Text>
              </View>
            ) : (
              <View style={styles.grid}>
                {filteredProducts.map((p) => (
                  <View key={p.id} style={styles.gridCard}>
                    <ProductCard product={p as any} />
                  </View>
                ))}
              </View>
            )}
          </>
        )}
        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollContent: {
    paddingBottom: 32,
  },

  /* Suggestions */
  suggestionSection: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
  },
  suggestionTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6B7280",
    marginBottom: 8,
  },
  suggestionScroll: {
    gap: 8,
    paddingBottom: 4,
  },

  /* Category Carousels */
  catSection: {
    marginBottom: 20,
  },
  catHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  catTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111827",
    letterSpacing: -0.3,
  },
  catSeeAll: {
    fontSize: 13,
    fontWeight: "600",
    color: "rgb(11, 119, 176)",
  },
  carouselScroll: {
    paddingHorizontal: 16,
    gap: 12,
    paddingRight: 32,
  },
  carouselCard: {
    width: 160,
  },

  /* Filtered Results */
  resultHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },
  resultCount: {
    fontSize: 13,
    color: "#9CA3AF",
    marginTop: 2,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 12,
    gap: 12,
  },
  gridCard: {
    width: "47%",
  },

  /* Empty */
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 64,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#9CA3AF",
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 13,
    color: "#D1D5DB",
    marginTop: 4,
  },
});
