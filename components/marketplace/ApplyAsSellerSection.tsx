"use client";

import { useAppSelector } from "@/store/hooks";
import { useMarketplace } from "@/contexts/marketplace-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export default function ApplyAsSellerSection() {
  const authUser = useAppSelector((s) => s.auth.user);
  const { isSeller, isAdmin, currentSeller } = useMarketplace();

  // Don't show if user is already a seller, admin
  if (isSeller || isAdmin) return null;
  // Don't show if not logged in
  if (!authUser) return null;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.applyCard}
        onPress={() => router.push("/merchant-apply" as any)}
        activeOpacity={0.8}
      >
        <View style={styles.applyIcon}>
          <Ionicons name="storefront-outline" size={28} color="#4F46E5" />
        </View>
        <View style={styles.applyContent}>
          <Text style={styles.applyTitle}>Become a Seller</Text>
          <Text style={styles.applySubtitle}>
            Create your store and start selling on Princetech
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  applyCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderStyle: "dashed",
    gap: 12,
  },
  applyIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  applyContent: {
    flex: 1,
  },
  applyTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  applySubtitle: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
});