"use client";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
    fetchAdminStats,
    fetchPendingApplications,
} from "@/store/slices/marketplaceSlice";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    Dimensions,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

export default function AdminDashboardScreen() {
  const dispatch = useAppDispatch();
  const [refreshing, setRefreshing] = useState(false);
  const { adminStats, adminRevenueChart, adminLoading } = useAppSelector(
    (s) => s.marketplace,
  );
  const { pendingApplications } = useAppSelector((s) => s.marketplace);

  const loadDashboardData = useCallback(async () => {
    await Promise.all([
      dispatch(fetchAdminStats()),
      dispatch(fetchPendingApplications()),
    ]);
  }, [dispatch]);

  useEffect(() => {
    void loadDashboardData();
  }, [loadDashboardData]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadDashboardData();
    } finally {
      setRefreshing(false);
    }
  }, [loadDashboardData]);

  const quickActions = [
    {
      id: "merchants",
      title: "Merchants",
      icon: "storefront-outline" as const,
      color: "#4F46E5",
      count: pendingApplications.length,
      route: "/(admin)/merchants",
    },
    {
      id: "products",
      title: "Products",
      icon: "cube-outline" as const,
      color: "#F59E0B",
      count: adminStats?.totalProducts || 0,
      route: "/(admin)/products",
    },
    {
      id: "users",
      title: "Users",
      icon: "people-outline" as const,
      color: "#10B981",
      count: adminStats?.totalBuyers || 0,
      route: "/(admin)/users",
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#1a1a1a" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Admin Dashboard</Text>
            <Text style={styles.headerSubtitle}>Platform Management</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.switchButton}
          onPress={() => router.replace("/(tabs)")}
        >
          <Ionicons name="swap-horizontal" size={18} color="#4F46E5" />
          <Text style={styles.switchButtonText}>Buyer Mode</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={["#4F46E5"]}
            tintColor="#4F46E5"
          />
        }
      >
        {/* Platform Stats */}
        {adminStats && (
          <View style={styles.statsGrid}>
            <View style={[styles.statCard, { backgroundColor: "#EEF2FF" }]}>
              <Ionicons name="cash" size={24} color="#4F46E5" />
              <Text style={[styles.statNumber, { color: "#4F46E5" }]}>
                ZMW {adminStats.totalRevenue.toLocaleString()}
              </Text>
              <Text style={styles.statLabel}>Total Revenue</Text>
              <View style={styles.growthBadge}>
                <Ionicons name="trending-up" size={12} color="#10B981" />
                <Text style={styles.growthText}>
                  +{adminStats.revenueGrowth}%
                </Text>
              </View>
            </View>
            <View style={[styles.statCard, { backgroundColor: "#FEF3C7" }]}>
              <Ionicons name="receipt" size={24} color="#F59E0B" />
              <Text style={[styles.statNumber, { color: "#F59E0B" }]}>
                {adminStats.totalOrders}
              </Text>
              <Text style={styles.statLabel}>Total Orders</Text>
              <View style={styles.growthBadge}>
                <Ionicons name="trending-up" size={12} color="#10B981" />
                <Text style={styles.growthText}>
                  +{adminStats.orderGrowth}%
                </Text>
              </View>
            </View>
            <View style={[styles.statCard, { backgroundColor: "#D1FAE5" }]}>
              <Ionicons name="people" size={24} color="#10B981" />
              <Text style={[styles.statNumber, { color: "#10B981" }]}>
                {adminStats.totalSellers}
              </Text>
              <Text style={styles.statLabel}>Sellers</Text>
              <View style={styles.growthBadge}>
                <Ionicons name="trending-up" size={12} color="#10B981" />
                <Text style={styles.growthText}>
                  +{adminStats.sellerGrowth}%
                </Text>
              </View>
            </View>
            <View style={[styles.statCard, { backgroundColor: "#FCE4EC" }]}>
              <Ionicons name="cart" size={24} color="#EF4444" />
              <Text style={[styles.statNumber, { color: "#EF4444" }]}>
                {adminStats.totalProducts}
              </Text>
              <Text style={styles.statLabel}>Products</Text>
            </View>
          </View>
        )}

        {/* Pending Applications Alert */}
        {pendingApplications.length > 0 && (
          <TouchableOpacity
            style={styles.alertBanner}
            onPress={() => router.push("/(admin)/merchants" as any)}
          >
            <Ionicons name="notifications" size={24} color="#D97706" />
            <View style={styles.alertContent}>
              <Text style={styles.alertTitle}>
                {pendingApplications.length} Pending Application
                {pendingApplications.length > 1 ? "s" : ""}
              </Text>
              <Text style={styles.alertSubtitle}>
                Review merchant applications
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#D97706" />
          </TouchableOpacity>
        )}

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Management</Text>
        <View style={styles.actionsGrid}>
          {quickActions.map((action) => (
            <TouchableOpacity
              key={action.id}
              style={styles.actionCard}
              onPress={() => router.push(action.route as any)}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.actionIcon,
                  { backgroundColor: `${action.color}15` },
                ]}
              >
                <Ionicons name={action.icon} size={32} color={action.color} />
              </View>
              <Text style={styles.actionTitle}>{action.title}</Text>
              {action.id === "merchants" && action.count > 0 && (
                <View style={styles.actionBadge}>
                  <Text style={styles.actionBadgeText}>{action.count}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Revenue Chart */}
        {adminRevenueChart.length > 0 && (
          <View style={styles.chartSection}>
            <Text style={styles.sectionTitle}>Revenue Overview</Text>
            <View style={styles.chartContainer}>
              <View style={styles.chartBars}>
                {adminRevenueChart.map((item: any, index: number) => {
                  const maxRevenue = Math.max(
                    ...adminRevenueChart.map((r: any) => r.revenue),
                  );
                  const height = (item.revenue / maxRevenue) * 140;
                  return (
                    <View key={index} style={styles.barContainer}>
                      <Text style={styles.barAmount}>
                        ZMW {(item.revenue / 1000).toFixed(0)}k
                      </Text>
                      <View
                        style={[
                          styles.bar,
                          {
                            height: Math.max(height, 8),
                            backgroundColor: "#4F46E5",
                            opacity: 0.5 + (height / 140) * 0.5,
                          },
                        ]}
                      />
                      <Text style={styles.barLabel}>{item.month}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          </View>
        )}

        {/* Platform Summary */}
        {adminStats && (
          <View style={styles.summarySection}>
            <Text style={styles.sectionTitle}>Platform Summary</Text>
            <View style={styles.summaryCard}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Total Buyers</Text>
                <Text style={styles.summaryValue}>
                  {adminStats.totalBuyers}
                </Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Total Sellers</Text>
                <Text style={styles.summaryValue}>
                  {adminStats.totalSellers}
                </Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Total Products</Text>
                <Text style={styles.summaryValue}>
                  {adminStats.totalProducts}
                </Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Total Orders</Text>
                <Text style={styles.summaryValue}>
                  {adminStats.totalOrders}
                </Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Pending Applications</Text>
                <Text style={[styles.summaryValue, { color: "#D97706" }]}>
                  {adminStats.pendingApplications}
                </Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Buyer Growth</Text>
                <Text style={[styles.summaryValue, { color: "#10B981" }]}>
                  +{adminStats.buyerGrowth}%
                </Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>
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
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1a1a1a",
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#6B7280",
  },
  switchButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  switchButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#4F46E5",
  },
  content: {
    flex: 1,
    padding: 16,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    minWidth: (width - 44) / 2,
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: "700",
  },
  statLabel: {
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "500",
  },
  growthBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  growthText: {
    fontSize: 11,
    color: "#10B981",
    fontWeight: "600",
  },
  alertBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF3C7",
    padding: 14,
    borderRadius: 12,
    gap: 12,
    marginBottom: 20,
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#92400E",
  },
  alertSubtitle: {
    fontSize: 12,
    color: "#A16207",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 12,
  },
  actionsGrid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  actionCard: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    gap: 10,
    position: "relative",
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },
  actionBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "#EF4444",
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  actionBadgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
  chartSection: {
    marginBottom: 24,
  },
  chartContainer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  chartBars: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    height: 180,
  },
  barContainer: {
    alignItems: "center",
    gap: 4,
    flex: 1,
  },
  barAmount: {
    fontSize: 9,
    color: "#6B7280",
  },
  bar: {
    width: 24,
    borderRadius: 6,
    minHeight: 4,
  },
  barLabel: {
    fontSize: 10,
    color: "#6B7280",
    fontWeight: "500",
  },
  summarySection: {
    marginBottom: 24,
  },
  summaryCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: "#6B7280",
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  divider: {
    height: 1,
    backgroundColor: "#F3F4F6",
  },
});
