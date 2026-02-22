"use client";
import { ProductCard } from "@/components/product-card";
import { SharedHeader } from "@/components/shared-header";
import PressableScale from "@/components/ui/pressable-scale";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchProducts } from "@/store/slices/productsSlice";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const CATEGORY_WIDTH = (width - 48) / 2;
const PRODUCT_GRID_WIDTH = (width - 48) / 2;

// CATEGORIES will be computed from products inside the component

const CATEGORY_COLORS: { [key: string]: string } = {
  Computers: "#FFCDD2",
  Accessories: "#B2DFDB",
  Monitors: "#BBDEFB",
  Furniture: "#FFF9C4",
  Games: "#E1BEE7",
};

const CATEGORY_TEXT_COLORS: { [key: string]: string } = {
  Computers: "#C62828",
  Accessories: "#00695C",
  Monitors: "#1565C0",
  Furniture: "#F57F17",
  Games: "#6A1B9A",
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

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  useEffect(() => {
    dispatch(fetchProducts({ page: 1 }));
  }, [dispatch]);

  // If user opens search but products haven't loaded yet, fetch them
  useEffect(() => {
    if (searchOpen && (!products || products.length === 0)) {
      dispatch(fetchProducts({ page: 1 }));
    }
  }, [searchOpen, products, dispatch]);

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

  const [activeIndex, setActiveIndex] = useState(0);
  const bannerWidth = width - 64;
  const slideSpacing = 12;
  const slides = [
    require("../../assets/images/banner3.png"),
    require("../../assets/images/banner1.png"),
    require("../../assets/images/banner2.png"),
  ];

  // continuous animation using Animated with duplicated slides
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const totalWidth = (bannerWidth + slideSpacing) * slides.length;
    const perSlideMs = 5000; // slower per-slide duration
    const duration = slides.length * perSlideMs; // total cycle duration

    const useNative = Platform.OS !== "web";

    anim.setValue(0);
    Animated.loop(
      Animated.timing(anim, {
        toValue: -totalWidth,
        duration,
        easing: Easing.linear,
        useNativeDriver: useNative,
      }),
    ).start();
  }, [anim]);

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      {/* Header with Search and Cart */}
      <SharedHeader
        title="Explore Categories"
        showSearch={searchOpen}
        showSearchIcon={!searchOpen}
        onSearchChange={(t) => setSearchValue(t)}
        searchValue={searchValue}
        onSearchIconPress={() => setSearchOpen(true)}
        headerColor="#4F46E5"
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {searchOpen && searchValue.trim().length > 0 ? (
          (() => {
            const q = searchValue.trim().toLowerCase();
            const filtered = (products || []).filter((p: any) => {
              const name = (p.name || p.title || p.product_name || "")
                .toString()
                .toLowerCase();
              const desc = (
                p.description ||
                p.product_description ||
                p.details ||
                ""
              )
                .toString()
                .toLowerCase();
              const category = (p.category || p.category_name || "")
                .toString()
                .toLowerCase();
              const seller = (p.seller?.name || "").toString().toLowerCase();
              const highlights = (p.highlights || []).join(" ").toLowerCase();

              return (
                name.includes(q) ||
                desc.includes(q) ||
                category.includes(q) ||
                seller.includes(q) ||
                highlights.includes(q)
              );
            });

            return (
              <View style={styles.searchResults}>
                <Text style={styles.searchResultsTitle}>
                  Search results for "{searchValue}"
                </Text>
                {filtered.length === 0 ? (
                  <Text style={styles.noResults}>No products found.</Text>
                ) : (
                  <View style={styles.productGrid}>
                    {filtered.map((product: any) => (
                      <View
                        key={product.id}
                        style={{ width: PRODUCT_GRID_WIDTH }}
                      >
                        <ProductCard product={product} />
                      </View>
                    ))}
                  </View>
                )}
              </View>
            );
          })()
        ) : (
          <>
            {/* Promotional Banner (continuous loop) */}
            <View style={[styles.bannerContainer, { overflow: "hidden" }]}>
              <Animated.View
                style={{
                  flexDirection: "row",
                  transform: [{ translateX: anim }],
                }}
              >
                {/** render two copies for seamless loop */}
                {[...slides, ...slides].map((src, i) => (
                  <TouchableOpacity
                    key={i}
                    activeOpacity={0.9}
                    onPress={() =>
                      router.push(
                        i % slides.length === 0
                          ? "/explore?promo=flash"
                          : i % slides.length === 1
                            ? "/explore?promo=delivery"
                            : "/explore?promo=new",
                      )
                    }
                    style={styles.banner}
                  >
                    <Image source={src} style={styles.bannerImage} />
                    <View style={styles.bannerOverlay} pointerEvents="none">
                      <Text style={styles.bannerTitle}>
                        {i % slides.length === 0
                          ? "Flash Sale!"
                          : i % slides.length === 1
                            ? "Free Delivery"
                            : "New Arrivals"}
                      </Text>
                      <Text style={styles.bannerSubtitle}>
                        {i % slides.length === 0
                          ? "Up to 50% off on selected items"
                          : i % slides.length === 1
                            ? "On orders above K10,000"
                            : "Check out the latest products"}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </Animated.View>
            </View>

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
                      <View
                        style={[
                          styles.categoryHeaderContainer,
                          {
                            backgroundColor:
                              CATEGORY_COLORS[category] || "#f0f0f0",
                          },
                        ]}
                      >
                        <View style={styles.categoryHeaderLeft}>
                          <Text
                            style={[
                              styles.categoryTitle,
                              {
                                color: CATEGORY_TEXT_COLORS[category] || "#000",
                              },
                            ]}
                          >
                            {category}
                          </Text>
                          <Text
                            style={[
                              styles.categoryCount,
                              {
                                color: CATEGORY_TEXT_COLORS[category] || "#666",
                              },
                            ]}
                          >
                            {" "}
                            ({categoryProducts.length} products)
                          </Text>
                        </View>

                        {categoryProducts.length > 4 && (
                          <PressableScale
                            style={styles.viewMoreSmall}
                            onPress={() => handleShowMore(category)}
                          >
                            <Text style={styles.viewMoreSmallText}>
                              View more
                            </Text>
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
          </>
        )}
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
    width: width - 80,
    height: 200,
    borderRadius: 12,
    marginRight: 8,
    overflow: "hidden",
  },
  bannerImage: {
    position: "absolute",
    left: 0,
    top: 0,
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  bannerOverlay: {
    position: "absolute",
    left: 16,
    bottom: 16,
    right: 16,
    backgroundColor: "rgba(0,0,0,0.32)",
    padding: 10,
    borderRadius: 8,
  },
  bannerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 4,
  },
  bannerSubtitle: {
    fontSize: 14,
    color: "#eee",
  },
  customPCSection: {
    marginTop: 24,
    marginBottom: 24,
  },
  searchResults: {
    paddingHorizontal: 8,
    marginBottom: 16,
  },
  searchResultsTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
  },
  noResults: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    paddingVertical: 24,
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
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  categoryHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
    lineHeight: 24,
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
