"use client";

import { useMarketplace } from "@/contexts/marketplace-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export default function SellerProfileSection() {
  const { currentSeller, isSeller } = useMarketplace();

  if (!isSeller || !currentSeller) return null;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.sellerBanner}
        onPress={() => router.replace("/(seller)" as any)}
        activeOpacity={0.8}
      >
        <View style={styles.sellerBannerLeft}>
          <View style={styles.sellerIcon}>
            <Ionicons name="storefront" size={24} color="#4F46E5" />
          </View>
          <View>
            <Text style={styles.sellerTitle}>Switch to Seller Dashboard</Text>
            <Text style={styles.sellerSubtitle}>
              {currentSeller.businessName}
            </Text>
          </View>
        </View>
        <View style={styles.switchIndicator}>
          <Ionicons name="arrow-forward" size={20} color="#4F46E5" />
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  sellerBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#EEF2FF",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#C7D2FE",
  },
  sellerBannerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  sellerIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  sellerTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#4338CA",
  },
  sellerSubtitle: {
    fontSize: 12,
    color: "#6366F1",
    marginTop: 2,
  },
  switchIndicator: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});