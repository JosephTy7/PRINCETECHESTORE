"use client";

import { ProductCard } from "@/components/product-card";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchProducts } from "@/store/slices/productsSlice";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
    Animated,
    Dimensions,
    FlatList,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const { width } = Dimensions.get("window");
const COLUMN_WIDTH = (width - 48) / 3;

const SUGGESTED_COMPONENTS = [
  { id: "ram", name: "RAM", icon: "chip" },
  { id: "storage", name: "Storage", icon: "disc" },
  { id: "video-card", name: "Video Card", icon: "flash" },
  { id: "processor", name: "Processor", icon: "cog" },
];

const SUGGESTED_ACCESSORIES = [
  { id: "acc-mouse", name: "Mouse", icon: "finger-print" },
  { id: "acc-keyboard", name: "Keyboard", icon: "pencil" },
  { id: "acc-headset", name: "Headset", icon: "headset" },
  { id: "acc-cooling", name: "Cooling Paste", icon: "thermometer" },
];

const SUGGESTED_BRANDS = [
  { id: "hp", name: "HP", icon: "square" },
  { id: "lenovo", name: "Lenovo", icon: "square" },
  { id: "mac", name: "Mac", icon: "square" },
  { id: "dell", name: "Dell", icon: "square" },
  { id: "asus", name: "ASUS", icon: "square" },
  { id: "acer", name: "Acer", icon: "square" },
];

export default function ProductsScreen() {
  const { category, promo } = useLocalSearchParams<{
    category: string;
    promo: string;
  }>();
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const dispatch = useAppDispatch();
  const products = useAppSelector((s) => s.products.products);
  const cart = useAppSelector((s) => s.cart.cart);
  const totalItems =
    cart?.items?.reduce((sum, it) => sum + (it.quantity || 0), 0) ?? 0;

  useEffect(() => {
    dispatch(fetchProducts({ page: 1 }));
  }, [dispatch]);

  const filteredProducts = useMemo(() => {
    return (products || []).filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesCategory = !category || product.category === category;
      // TODO: Add promo filtering logic here
      const matchesPromo = !promo || true; // For now, show all products for promo
      return matchesSearch && matchesCategory && matchesPromo;
    });
  }, [products, searchQuery, category, promo]);

  return (
    <View style={styles.container}>
      {/* Header with Back, Search and Cart */}
      {/* <SharedHeader showSearch={true} searchValue={searchQuery} onSearchChange={setSearchQuery} /> */}

      {/* <TouchableOpacity style={styles.sidebarMenuButton} onPress={() => setSidebarOpen(!sidebarOpen)}>
        <Ionicons name="menu" size={24} color="#000" />
      </TouchableOpacity> */}

      <ScrollView
        style={styles.suggestionsContainer}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.suggestionsContent}
      >
        <Text style={styles.suggestionsTitle}>Components:</Text>
        {SUGGESTED_COMPONENTS.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.suggestionTag}
            onPress={() => setSearchQuery(item.name)}
          >
            <Ionicons name={item.icon as any} size={16} color="#000" />
            <Text style={styles.suggestionText}>{item.name}</Text>
          </TouchableOpacity>
        ))}

        <Text style={[styles.suggestionsTitle, { marginLeft: 16 }]}>
          Accessories:
        </Text>
        {SUGGESTED_ACCESSORIES.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.suggestionTag}
            onPress={() => setSearchQuery(item.name)}
          >
            <Ionicons name={item.icon as any} size={16} color="#000" />
            <Text style={styles.suggestionText}>{item.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        style={styles.brandsContainer}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.brandsContent}
      >
        <Text style={styles.brandsTitle}>Popular Brands:</Text>
        {SUGGESTED_BRANDS.map((brand) => (
          <TouchableOpacity
            key={brand.id}
            style={styles.brandTag}
            onPress={() => setSearchQuery(brand.name)}
          >
            <Text style={styles.brandText}>{brand.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {sidebarOpen && (
        <View
          style={styles.sidebarOverlay}
          onTouchEnd={() => setSidebarOpen(false)}
        />
      )}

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
          <TouchableOpacity
            style={styles.sidebarItem}
            onPress={() => {
              router.push("/");
              setSidebarOpen(false);
            }}
          >
            <Ionicons name="home" size={20} color="#333" />
            <Text style={styles.sidebarItemText}>Home</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.sidebarItem}
            onPress={() => setSidebarOpen(false)}
          >
            <Ionicons name="filter" size={20} color="#333" />
            <Text style={styles.sidebarItemText}>Filter by Price</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.sidebarItem}
            onPress={() => setSidebarOpen(false)}
          >
            <Ionicons name="star" size={20} color="#333" />
            <Text style={styles.sidebarItemText}>Top Rated</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.sidebarItem}
            onPress={() => setSidebarOpen(false)}
          >
            <Ionicons name="flame" size={20} color="#333" />
            <Text style={styles.sidebarItemText}>Best Sellers</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.sidebarItem}
            onPress={() => {
              router.push("/cart");
              setSidebarOpen(false);
            }}
          >
            <Ionicons name="cart" size={20} color="#333" />
            <Text style={styles.sidebarItemText}>My Cart</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.sidebarItem}
            onPress={() => setSidebarOpen(false)}
          >
            <Ionicons name="heart" size={20} color="#333" />
            <Text style={styles.sidebarItemText}>Wishlist</Text>
          </TouchableOpacity>
        </ScrollView>
      </Animated.View>

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id.toString()}
        numColumns={3}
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
        renderItem={({ item }) => (
          <View style={styles.productWrapper}>
            <ProductCard product={item} />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#fff",
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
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
  sidebarMenuButton: {
    position: "absolute",
    top: 16,
    right: 16,
    zIndex: 500,
    padding: 8,
  },
  suggestionsContainer: {
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    marginTop: 40,
    maxHeight: 80,
    paddingBottom: 20,
    paddingTop: 10,
  },
  suggestionsContent: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
    alignItems: "center",
  },
  suggestionsTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: "#666",
    marginRight: 8,
  },
  suggestionTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f0f0f0",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
    marginRight: 8,
    width: 80,
    height: 30,
  },
  suggestionText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#000",
  },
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
    backgroundColor: "#fff",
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
    borderBottomColor: "#eee",
  },
  sidebarTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000",
  },
  sidebarContent: {
    flex: 1,
    paddingVertical: 8,
  },
  sidebarItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  sidebarItemText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
  },
  content: {
    padding: 16,
  },
  headerContent: {
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 4,
  },
  resultCount: {
    fontSize: 14,
    color: "#666",
  },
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
  row: {
    justifyContent: "flex-start",
    marginBottom: 16,
  },
  productWrapper: {
    width: COLUMN_WIDTH,
    marginRight: 16,
    marginBottom: 8,
  },
  brandsContainer: {
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    maxHeight: 80,
    paddingBottom: 20,
    paddingTop: 10,
    marginBottom: 10,
    paddingHorizontal: 10,
  },
  // brandsContent: {
  //   paddingHorizontal: 12,
  //   paddingVertical: 8,
  //   gap: 8,
  //   alignItems: "center",
  // },
  brandsTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: "#666",
    marginRight: 8,
  },
  brandTag: {
    backgroundColor: "#000",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 8,
    width: 80,
    height: 25,
  },
  brandText: {
    fontSize: 10,
    textAlign: "center",
    fontWeight: "400",
    color: "#ffffff",
  },
});
