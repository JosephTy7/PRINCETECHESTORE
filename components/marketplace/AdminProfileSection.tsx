"use client";

import { useAppSelector } from "@/store/hooks";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export default function AdminProfileSection() {
  const authUser = useAppSelector((s) => s.auth.user);
  const isAdmin = (authUser as any)?.role === "admin";

  if (!isAdmin) return null;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.adminBanner}
        onPress={() => router.replace("/(admin)" as any)}
        activeOpacity={0.8}
      >
        <View style={styles.adminBannerLeft}>
          <View style={styles.adminIcon}>
            <Ionicons name="shield-checkmark" size={24} color="#DC2626" />
          </View>
          <View>
            <Text style={styles.adminTitle}>Admin Dashboard</Text>
            <Text style={styles.adminSubtitle}>Platform Management</Text>
          </View>
        </View>
        <View style={styles.switchIndicator}>
          <Ionicons name="arrow-forward" size={20} color="#DC2626" />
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
  adminBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FEE2E2",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  adminBannerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  adminIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  adminTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#DC2626",
  },
  adminSubtitle: {
    fontSize: 12,
    color: "#EF4444",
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