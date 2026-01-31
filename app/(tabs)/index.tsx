"use client";
import { ProductCard } from "@/components/product-card";
import { SharedHeader } from "@/components/shared-header";
import PressableScale from "@/components/ui/pressable-scale";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchProducts } from "@/store/slices/productsSlice";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect } from "react";
import { Dimensions, ScrollView, StyleSheet, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const CATEGORY_WIDTH = (width - 48) / 2;
const PRODUCT_GRID_WIDTH = (width - 48) / 2;

// CATEGORIES will be computed from products inside the component

const CATEGORY_COLORS: { [key: string]: string } = {
  Computers: "#FF6B6B",
  Accessories: "#4ECDC4",
  Monitors: "#45B7D1",
  Furniture: "#F7B731",
  Games: "#5F27CD",
};

const createSubcategories = (categoryProducts: any[]) => {
  const subcategories = [];
  for (let i = 0; i < categoryProducts.length; i += 4) {
    subcategories.push(categoryProducts.slice(i, i + 4));
  }
  return subcategories;
};

export default function HomeScreen() {
  const dispatch = useAppDispatch();
  const { products } = useAppSelector((s) => s.products);
  const cart = useAppSelector((s) => s.cart.cart);
  const totalItems = cart
    ? cart.items.reduce((sum, it) => sum + it.quantity, 0)
    : 0;
  const insets = useSafeAreaInsets();

  useEffect(() => {
    dispatch(fetchProducts({ page: 1 }));
  }, [dispatch]);

  const handleCategoryPress = (category: string) => {
    router.push({
      pathname: "/explore",
      params: { category },
    });
  };

  const handleShowMore = (category: string) => {
    router.push({
      pathname: "/explore",
      params: { category },
    });
  };

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header with Search and Cart */}
      <SharedHeader title="Shop by Category" showSearch={false} />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Promotional Banner */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.bannerContainer}
          contentContainerStyle={styles.bannerContent}
        >
          <PressableScale
            style={[styles.banner, { backgroundColor: "#FFE5E5" }]}
            onPress={() => router.push("/explore?promo=flash")}
          >
            <Text style={styles.bannerTitle}>Flash Sale!</Text>
            <Text style={styles.bannerSubtitle}>
              Up to 50% off on selected items
            </Text>
          </PressableScale>
          <PressableScale
            style={[styles.banner, { backgroundColor: "#E5F5FF" }]}
            onPress={() => router.push("/explore?promo=delivery")}
          >
            <Text style={styles.bannerTitle}>Free Delivery</Text>
            <Text style={styles.bannerSubtitle}>On orders above K500</Text>
          </PressableScale>
          <PressableScale
            style={[styles.banner, { backgroundColor: "#F0FFE5" }]}
            onPress={() => router.push("/explore?promo=new")}
          >
            <Text style={styles.bannerTitle}>New Arrivals</Text>
            <Text style={styles.bannerSubtitle}>
              Check out the latest products
            </Text>
          </PressableScale>
        </ScrollView>

        {/* Custom PC Builder Section */}
        <View style={styles.customPCSection}>
          <PressableScale
            onPress={() => router.push("/custom-pc")}
            style={styles.customPCCard}
          >
            <View style={styles.customPCContent}>
              <Ionicons name="build" size={48} color="#fff" />
              <Text style={styles.customPCTitle}>Build Your Custom PC</Text>
              <Text style={styles.customPCSubtitle}>
                Select components to create your perfect setup
              </Text>
            </View>
          </PressableScale>
        </View>

        {/* Categories with Products */}
        <View style={styles.categoriesGrid}>
          {Array.from(new Set(products.map((p) => p.category)))
            .sort()
            .map((category, index) => {
              const categoryProducts = products.filter(
                (p) => p.category === category,
              );
              const subcategories = createSubcategories(categoryProducts);

              return (
                <View key={index} style={styles.categorySection}>
                  {/* Category Header - Text Based */}
                  <View style={styles.categoryHeaderContainer}>
                    <View style={styles.categoryHeaderLeft}>
                      <Text style={styles.categoryTitle}>{category}</Text>
                      <Text style={styles.categoryCount}>
                        {" "}
                        ({categoryProducts.length} products)
                      </Text>
                    </View>

                    {categoryProducts.length > 4 && (
                      <PressableScale
                        style={styles.viewMoreSmall}
                        onPress={() => handleShowMore(category)}
                      >
                        <Text style={styles.viewMoreSmallText}>View more</Text>
                      </PressableScale>
                    )}
                  </View>

                  {/* Product Grid for First Subcategory */}
                  {subcategories.length > 0 && (
                    <View style={styles.productSection}>
                      <View style={styles.productGrid}>
                        {subcategories[0].map((product) => (
                          <View
                            key={product.id}
                            style={{ width: PRODUCT_GRID_WIDTH }}
                          >
                            <ProductCard product={product} />
                          </View>
                        ))}
                      </View>
                    </View>
                  )}
                </View>
              );
            })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function getCategoryIcon(category: string): any {
  const icons: { [key: string]: string } = {
    Computers: "desktop",
    Accessories: "bluetooth",
    Monitors: "tv",
    Furniture: "home",
    Games: "game-controller",
  };
  return icons[category] || "cube";
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  headerTitle: {
    fontSize: 24,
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
  content: {
    flex: 1,
    padding: 16,
  },
  bannerContainer: {
    marginBottom: 24,
  },
  bannerContent: {
    gap: 12,
  },
  banner: {
    width: width - 64,
    padding: 20,
    borderRadius: 12,
    marginRight: 12,
  },
  bannerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 4,
  },
  bannerSubtitle: {
    fontSize: 14,
    color: "#666",
  },
  customPCSection: {
    marginTop: 24,
    marginBottom: 24,
  },
  customPCCard: {
    backgroundColor: "#FF6B6B",
    borderRadius: 12,
    padding: 24,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 5,
  },
  customPCContent: {
    alignItems: "center",
    gap: 12,
  },
  customPCTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },
  customPCSubtitle: {
    fontSize: 14,
    color: "#fff",
    opacity: 0.9,
    textAlign: "center",
  },
  categoriesGrid: {
    gap: 24,
  },
  categorySection: {
    marginBottom: 16,
  },
  categoryHeaderContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    paddingVertical: 4,
  },
  categoryHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
    lineHeight: 20,
  },
  categoryCount: {
    fontSize: 14,
    color: "#999",
    lineHeight: 20,
  },
  viewMoreSmall: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  viewMoreSmallText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#0066cc",
  },
  productSection: {
    marginTop: 16,
  },
  productGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 16,
  },
  productCard: {
    width: PRODUCT_GRID_WIDTH,
    backgroundColor: "#fff",
    borderRadius: 8,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  productCardPressed: {
    transform: [{ scale: 0.985 }],
    opacity: 0.96,
  },
  productImage: {
    width: "100%",
    height: 120,
    resizeMode: "cover",
  },
  productInfo: {
    padding: 12,
  },
  productName: {
    fontSize: 12,
    fontWeight: "600",
    color: "#000",
    marginBottom: 6,
  },
  productPrice: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#FF6B6B",
  },
  showMoreButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f0f0f0",
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 12,
    gap: 8,
  },
  showMoreText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
  },
});
