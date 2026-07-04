"use client";

import { useMarketplace } from "@/contexts/marketplace-context";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
    fetchSellerAnalytics,
    fetchSellerOrders,
    fetchSellerProducts,
} from "@/store/slices/marketplaceSlice";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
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

export default function SellerDashboardScreen() {
  const { currentSeller } = useMarketplace();
  const dispatch = useAppDispatch();
  const [refreshing, setRefreshing] = useState(false);
  const { sellerProducts, sellerOrders, sellerAnalytics } = useAppSelector(
    (s) => s.marketplace,
  );

  const loadDashboardData = useCallback(async () => {
    if (!currentSeller?.id) return;

    await Promise.all([
      dispatch(fetchSellerProducts(currentSeller.id)),
      dispatch(fetchSellerOrders(currentSeller.id)),
      dispatch(fetchSellerAnalytics(currentSeller.id)),
    ]);
  }, [currentSeller?.id, dispatch]);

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

  const stats = useMemo(() => {
    const totalProducts = sellerProducts.length;
    const totalOrders = sellerOrders.length;
    const revenue = sellerOrders
      .filter((o) => o.status === "completed" || o.status === "processing")
      .reduce((sum, o) => sum + o.total, 0);
    const pendingOrders = sellerOrders.filter(
      (o) => o.status === "pending",
    ).length;
    const lowStock = sellerProducts.filter(
      (p) => p.stockStatus === "low_stock" || p.stockStatus === "out_of_stock",
    ).length;

    return { totalProducts, totalOrders, revenue, pendingOrders, lowStock };
  }, [sellerProducts, sellerOrders]);

  const recentActivity = useMemo(() => {
    return [...sellerOrders]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, 5);
  }, [sellerOrders]);

  const quickActions = [
    {
      id: "products",
      title: "Products",
      icon: "cube-outline" as const,
      color: "#4F46E5",
      count: stats.totalProducts,
      route: "/(seller)/products",
    },
    {
      id: "orders",
      title: "Orders",
      icon: "receipt-outline" as const,
      color: "#F59E0B",
      count: stats.totalOrders,
      route: "/(seller)/orders",
    },
    {
      id: "analytics",
      title: "Analytics",
      icon: "bar-chart-outline" as const,
      color: "#10B981",
      count: null,
      route: "/(seller)/analytics",
    },
    {
      id: "settings",
      title: "Store Settings",
      icon: "settings-outline" as const,
      color: "#8B5CF6",
      count: null,
      route: "/(seller)/settings",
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
          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle}>Seller Dashboard</Text>
            {currentSeller && (
              <Text style={styles.storeName}>{currentSeller.businessName}</Text>
            )}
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
        {/* Stats Cards */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: "#EEF2FF" }]}>
            <Ionicons name="cube" size={24} color="#4F46E5" />
            <Text style={[styles.statNumber, { color: "#4F46E5" }]}>
              {stats.totalProducts}
            </Text>
            <Text style={styles.statLabel}>Products</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "#FEF3C7" }]}>
            <Ionicons name="receipt" size={24} color="#F59E0B" />
            <Text style={[styles.statNumber, { color: "#F59E0B" }]}>
              {stats.totalOrders}
            </Text>
            <Text style={styles.statLabel}>Orders</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "#D1FAE5" }]}>
            <Ionicons name="cash" size={24} color="#10B981" />
            <Text style={[styles.statNumber, { color: "#10B981" }]}>
              ZMW {stats.revenue.toLocaleString()}
            </Text>
            <Text style={styles.statLabel}>Revenue</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "#FCE4EC" }]}>
            <Ionicons name="hourglass" size={24} color="#EF4444" />
            <Text style={[styles.statNumber, { color: "#EF4444" }]}>
              {stats.pendingOrders}
            </Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
        </View>

        {/* Low Stock Warning */}
        {stats.lowStock > 0 && (
          <View style={styles.warningBanner}>
            <Ionicons name="warning" size={20} color="#D97706" />
            <Text style={styles.warningText}>
              {stats.lowStock} product{stats.lowStock > 1 ? "s" : ""} with low
              or out of stock
            </Text>
            <TouchableOpacity onPress={() => router.push("/(seller)/products")}>
              <Text style={styles.warningAction}>View</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActionsGrid}>
          {quickActions.map((action) => (
            <TouchableOpacity
              key={action.id}
              style={styles.quickActionCard}
              onPress={() => router.push(action.route as any)}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.quickActionIcon,
                  { backgroundColor: `${action.color}15` },
                ]}
              >
                <Ionicons name={action.icon} size={28} color={action.color} />
              </View>
              <Text style={styles.quickActionTitle}>{action.title}</Text>
              {action.count !== null && (
                <Text
                  style={[styles.quickActionCount, { color: action.color }]}
                >
                  {action.count}
                </Text>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Recent Activity */}
        <Text style={styles.sectionTitle}>Recent Orders</Text>
        {recentActivity.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={48} color="#ccc" />
            <Text style={styles.emptyText}>No orders yet</Text>
          </View>
        ) : (
          recentActivity.map((order) => (
            <View key={order.id} style={styles.activityItem}>
              <View style={styles.activityLeft}>
                <Text style={styles.activityOrderNumber}>
                  {order.orderNumber}
                </Text>
                <Text style={styles.activityCustomer}>
                  {order.customerName}
                </Text>
              </View>
              <View style={styles.activityRight}>
                <Text
                  style={[
                    styles.activityStatus,
                    {
                      color:
                        order.status === "completed"
                          ? "#10B981"
                          : order.status === "processing"
                            ? "#F59E0B"
                            : order.status === "cancelled"
                              ? "#EF4444"
                              : "#6B7280",
                    },
                  ]}
                >
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </Text>
                <Text style={styles.activityAmount}>
                  ZMW {order.total.toLocaleString()}
                </Text>
              </View>
            </View>
          ))
        )}

        {/* Analytics Preview */}
        {sellerAnalytics && sellerAnalytics.revenue.length > 0 && (
          <View style={styles.analyticsPreview}>
            <Text style={styles.sectionTitle}>Revenue Overview</Text>
            <View style={styles.chartBars}>
              {sellerAnalytics.revenue.slice(-6).map((item, index) => {
                const maxAmount = Math.max(
                  ...sellerAnalytics.revenue.map((r) => r.amount),
                );
                const height = (item.amount / maxAmount) * 120;
                return (
                  <View key={index} style={styles.barContainer}>
                    <Text style={styles.barAmount}>
                      ZMW {(item.amount / 1000).toFixed(0)}k
                    </Text>
                    <View
                      style={[
                        styles.bar,
                        {
                          height,
                          backgroundColor: "#4F46E5",
                          opacity: 0.6 + (height / 120) * 0.4,
                        },
                      ]}
                    />
                    <Text style={styles.barLabel}>{item.month}</Text>
                  </View>
                );
              })}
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
  headerTitleContainer: {
    gap: 2,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1a1a1a",
  },
  storeName: {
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
    fontSize: 20,
    fontWeight: "700",
  },
  statLabel: {
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "500",
  },
  warningBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF3C7",
    padding: 12,
    borderRadius: 10,
    gap: 8,
    marginBottom: 20,
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    color: "#92400E",
    fontWeight: "500",
  },
  warningAction: {
    fontSize: 13,
    fontWeight: "600",
    color: "#4F46E5",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 12,
    marginTop: 8,
  },
  quickActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 24,
  },
  quickActionCard: {
    flex: 1,
    minWidth: (width - 44) / 2,
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 8,
    alignItems: "center",
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  quickActionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },
  quickActionCount: {
    fontSize: 20,
    fontWeight: "700",
  },
  activityItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#F3F4F6",
  },
  activityLeft: {
    gap: 2,
  },
  activityOrderNumber: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  activityCustomer: {
    fontSize: 12,
    color: "#6B7280",
  },
  activityRight: {
    alignItems: "flex-end",
    gap: 2,
  },
  activityStatus: {
    fontSize: 12,
    fontWeight: "600",
  },
  activityAmount: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1a1a1a",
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
  analyticsPreview: {
    marginTop: 8,
    marginBottom: 24,
  },
  chartBars: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    height: 200,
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
});
