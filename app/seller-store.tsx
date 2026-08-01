"use client";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchSellerById,
  fetchSellerProducts,
} from "@/store/slices/marketplaceSlice";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import {
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

export default function SellerStoreScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const { selectedSeller, sellerProducts } = useAppSelector(
    (s) => s.marketplace
  );

  useEffect(() => {
    if (id) {
      dispatch(fetchSellerById(id));
      dispatch(fetchSellerProducts(id));
    }
  }, [id, dispatch]);

  if (!selectedSeller) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#1a1a1a" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Store</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.loadingState}>
          <Text style={styles.loadingText}>Loading store...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1a1a1a" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{selectedSeller.businessName}</Text>
        <View style={{ width: 24 }} />
      </View>

      <FlatList
        data={sellerProducts}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.storeHeader}>
            {/* Store Banner */}
            <View style={styles.storeBanner}>
              <View style={styles.storeLogo}>
                <Ionicons name="storefront" size={40} color="#4F46E5" />
              </View>
              <Text style={styles.storeName}>
                {selectedSeller.businessName}
              </Text>
              <View style={styles.ratingRow}>
                <Ionicons name="star" size={16} color="#F59E0B" />
                <Text style={styles.ratingText}>
                  {selectedSeller.rating.toFixed(1)}
                </Text>
                {selectedSeller.verified && (
                  <View style={styles.verifiedBadge}>
                    <Ionicons name="checkmark-circle" size={14} color="#10B981" />
                    <Text style={styles.verifiedText}>Verified</Text>
                  </View>
                )}
              </View>
              <Text style={styles.storeDescription}>
                {selectedSeller.businessDescription}
              </Text>
            </View>

            {/* Store Stats */}
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {selectedSeller.totalProducts}
                </Text>
                <Text style={styles.statLabel}>Products</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {selectedSeller.totalOrders}
                </Text>
                <Text style={styles.statLabel}>Orders</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  ZMW {selectedSeller.revenue.toLocaleString()}
                </Text>
                <Text style={styles.statLabel}>Revenue</Text>
              </View>
            </View>

            {/* Contact Info */}
            <View style={styles.contactSection}>
              <View style={styles.contactRow}>
                <Ionicons name="call-outline" size={16} color="#6B7280" />
                <Text style={styles.contactText}>
                  {selectedSeller.contactInfo.phone}
                </Text>
              </View>
              <View style={styles.contactRow}>
                <Ionicons name="mail-outline" size={16} color="#6B7280" />
                <Text style={styles.contactText}>
                  {selectedSeller.contactInfo.email}
                </Text>
              </View>
              <View style={styles.contactRow}>
                <Ionicons name="location-outline" size={16} color="#6B7280" />
                <Text style={styles.contactText}>
                  {selectedSeller.contactInfo.address}
                </Text>
              </View>
            </View>

            {/* Products Section Title */}
            <Text style={styles.productsTitle}>
              Products ({sellerProducts.length})
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="cube-outline" size={48} color="#D1D5DB" />
            <Text style={styles.emptyText}>No products yet</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.productCard}
            activeOpacity={0.7}
            onPress={() => router.push(`/product/${item.id}` as any)}
          >
            <View style={styles.productImage}>
              <Ionicons name="image" size={32} color="#D1D5DB" />
            </View>
            <View style={styles.productInfo}>
              <Text style={styles.productName} numberOfLines={2}>
                {item.name}
              </Text>
              <Text style={styles.productPrice}>
                ZMW {item.price.toLocaleString()}
              </Text>
              <View style={styles.productRating}>
                <Ionicons name="star" size={12} color="#F59E0B" />
                <Text style={styles.productRatingText}>{item.rating}</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1a1a1a",
    flex: 1,
    textAlign: "center",
  },
  loadingState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    fontSize: 14,
    color: "#9CA3AF",
  },
  listContent: {
    padding: 12,
  },
  storeHeader: {
    marginBottom: 16,
  },
  storeBanner: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 24,
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  storeLogo: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  storeName: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1a1a1a",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    backgroundColor: "#D1FAE5",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  verifiedText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#10B981",
  },
  storeDescription: {
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
    marginTop: 4,
    lineHeight: 18,
  },
  statsRow: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    gap: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: "#E5E7EB",
  },
  statValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#4F46E5",
  },
  statLabel: {
    fontSize: 11,
    color: "#9CA3AF",
  },
  contactSection: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginTop: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 8,
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  contactText: {
    fontSize: 13,
    color: "#6B7280",
  },
  productsTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1a1a1a",
    marginTop: 20,
    marginBottom: 8,
  },
  productCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 10,
    margin: 4,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#F3F4F6",
  },
  productImage: {
    height: 120,
    backgroundColor: "#F9FAFB",
    alignItems: "center",
    justifyContent: "center",
  },
  productInfo: {
    padding: 10,
    gap: 4,
  },
  productName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  productPrice: {
    fontSize: 14,
    fontWeight: "700",
    color: "#4F46E5",
  },
  productRating: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  productRatingText: {
    fontSize: 11,
    color: "#6B7280",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 32,
    gap: 8,
  },
  emptyText: {
    fontSize: 14,
    color: "#9CA3AF",
  },
});