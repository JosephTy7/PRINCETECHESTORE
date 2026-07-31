"use client";

import { useMarketplace } from "@/contexts/marketplace-context";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchSellerAnalytics } from "@/store/slices/marketplaceSlice";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useMemo } from "react";
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

export default function SellerAnalyticsScreen() {
  const { currentSeller } = useMarketplace();
  const dispatch = useAppDispatch();
  const { sellerAnalytics, sellerProducts, sellerOrders } = useAppSelector(
    (s) => s.marketplace
  );

  useEffect(() => {
    if (currentSeller?.id) {
      dispatch(fetchSellerAnalytics(currentSeller.id));
    }
  }, [currentSeller?.id, dispatch]);

  const summary = useMemo(() => {
    if (!sellerAnalytics) return null;
    const totalRevenue = sellerAnalytics.revenue.reduce(
      (sum, r) => sum + r.amount,
      0
    );
    const totalOrders = sellerAnalytics.orders.reduce(
      (sum, o) => sum + o.count,
      0
    );
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    return { totalRevenue, totalOrders, avgOrderValue };
  }, [sellerAnalytics]);

  const bestSellers = useMemo(() => {
    if (!sellerAnalytics) return [];
    return [...sellerAnalytics.topProducts].sort(
      (a, b) => b.sales - a.sales
    );
  }, [sellerAnalytics]);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#1a1a1a" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Analytics</Text>
        </View>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Summary Cards */}
        {summary && (
          <View style={styles.summaryGrid}>
            <View style={styles.summaryCard}>
              <View style={[styles.summaryIcon, { backgroundColor: "#D1FAE5" }]}>
                <Ionicons name="cash" size={24} color="#10B981" />
              </View>
              <Text style={styles.summaryValue}>
                ZMW {summary.totalRevenue.toLocaleString()}
              </Text>
              <Text style={styles.summaryLabel}>Total Revenue</Text>
            </View>
            <View style={styles.summaryCard}>
              <View style={[styles.summaryIcon, { backgroundColor: "#DBEAFE" }]}>
                <Ionicons name="receipt" size={24} color="#3B82F6" />
              </View>
              <Text style={styles.summaryValue}>{summary.totalOrders}</Text>
              <Text style={styles.summaryLabel}>Total Orders</Text>
            </View>
            <View style={styles.summaryCard}>
              <View style={[styles.summaryIcon, { backgroundColor: "#FEF3C7" }]}>
                <Ionicons name="trending-up" size={24} color="#F59E0B" />
              </View>
              <Text style={styles.summaryValue}>
                ZMW {summary.avgOrderValue.toFixed(0)}
              </Text>
              <Text style={styles.summaryLabel}>Avg Order Value</Text>
            </View>
          </View>
        )}

        {/* Revenue Chart */}
        {sellerAnalytics && sellerAnalytics.revenue.length > 0 && (
          <View style={styles.chartSection}>
            <Text style={styles.sectionTitle}>Revenue Trends</Text>
            <View style={styles.chartContainer}>
              <View style={styles.chartBars}>
                {sellerAnalytics.revenue.map((item, index) => {
                  const maxAmount = Math.max(
                    ...sellerAnalytics.revenue.map((r) => r.amount)
                  );
                  const height = (item.amount / maxAmount) * 160;
                  return (
                    <View key={index} style={styles.barContainer}>
                      <Text style={styles.barAmount}>
                        ZMW {(item.amount / 1000).toFixed(0)}k
                      </Text>
                      <View
                        style={[
                          styles.bar,
                          {
                            height: Math.max(height, 8),
                            backgroundColor: "#4F46E5",
                            opacity: 0.5 + (height / 160) * 0.5,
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

        {/* Order Trends */}
        {sellerAnalytics && sellerAnalytics.orders.length > 0 && (
          <View style={styles.chartSection}>
            <Text style={styles.sectionTitle}>Order Trends</Text>
            <View style={styles.chartContainer}>
              <View style={styles.chartBars}>
                {sellerAnalytics.orders.map((item, index) => {
                  const maxCount = Math.max(
                    ...sellerAnalytics.orders.map((o) => o.count)
                  );
                  const height = (item.count / maxCount) * 160;
                  return (
                    <View key={index} style={styles.barContainer}>
                      <Text style={styles.barAmount}>{item.count}</Text>
                      <View
                        style={[
                          styles.bar,
                          {
                            height: Math.max(height, 8),
                            backgroundColor: "#10B981",
                            opacity: 0.5 + (height / 160) * 0.5,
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

        {/* Best Selling Products */}
        {bestSellers.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Best Selling Products</Text>
            {bestSellers.map((product, index) => (
              <View key={product.id} style={styles.productRow}>
                <View style={styles.rankBadge}>
                  <Text style={styles.rankText}>{index + 1}</Text>
                </View>
                <View style={styles.productInfo}>
                  <Text style={styles.productName} numberOfLines={1}>
                    {product.name}
                  </Text>
                  <Text style={styles.productSales}>
                    {product.sales} units sold
                  </Text>
                </View>
                <Text style={styles.productRevenue}>
                  ZMW {product.revenue.toLocaleString()}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Category Breakdown */}
        {sellerAnalytics && sellerAnalytics.categoryBreakdown.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Category Breakdown</Text>
            {sellerAnalytics.categoryBreakdown.map((cat, index) => (
              <View key={index} style={styles.categoryRow}>
                <View style={styles.categoryInfo}>
                  <Text style={styles.categoryName}>{cat.category}</Text>
                  <Text style={styles.categoryCount}>{cat.count} products</Text>
                </View>
                <View style={styles.categoryBar}>
                  <View
                    style={[
                      styles.categoryBarFill,
                      {
                        width: `${Math.min(
                          (cat.revenue /
                            Math.max(
                              ...sellerAnalytics.categoryBreakdown.map(
                                (c) => c.revenue
                              )
                            )) *
                            100,
                          100
                        )}%`,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.categoryRevenue}>
                  ZMW {cat.revenue.toLocaleString()}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Daily Visitors */}
        {sellerAnalytics && sellerAnalytics.dailyVisitors.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Visitors</Text>
            <View style={styles.visitorsContainer}>
              {sellerAnalytics.dailyVisitors.map((day, index) => (
                <View key={index} style={styles.visitorRow}>
                  <Text style={styles.visitorDate}>{day.date}</Text>
                  <View style={styles.visitorBar}>
                    <View
                      style={[
                        styles.visitorBarFill,
                        {
                          width: `${Math.min(
                            (day.count / 100) * 100,
                            100
                          )}%`,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.visitorCount}>{day.count}</Text>
                </View>
              ))}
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
  content: {
    flex: 1,
    padding: 16,
  },
  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 24,
  },
  summaryCard: {
    flex: 1,
    minWidth: (width - 44) / 2,
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 8,
  },
  summaryIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1a1a1a",
  },
  summaryLabel: {
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "500",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 12,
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
    width: 28,
    borderRadius: 6,
    minHeight: 4,
  },
  barLabel: {
    fontSize: 10,
    color: "#6B7280",
    fontWeight: "500",
  },
  section: {
    marginBottom: 24,
  },
  productRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    gap: 12,
  },
  rankBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  rankText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#4F46E5",
  },
  productInfo: {
    flex: 1,
    gap: 2,
  },
  productName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  productSales: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  productRevenue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#4F46E5",
  },
  categoryRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    gap: 10,
  },
  categoryInfo: {
    width: 100,
    gap: 2,
  },
  categoryName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  categoryCount: {
    fontSize: 11,
    color: "#9CA3AF",
  },
  categoryBar: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#F3F4F6",
    overflow: "hidden",
  },
  categoryBarFill: {
    height: "100%",
    backgroundColor: "#4F46E5",
    borderRadius: 4,
  },
  categoryRevenue: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1a1a1a",
    width: 80,
    textAlign: "right",
  },
  visitorsContainer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 8,
  },
  visitorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  visitorDate: {
    fontSize: 12,
    color: "#6B7280",
    width: 80,
  },
  visitorBar: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#F3F4F6",
    overflow: "hidden",
  },
  visitorBarFill: {
    height: "100%",
    backgroundColor: "#4F46E5",
    borderRadius: 3,
  },
  visitorCount: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1a1a1a",
    width: 30,
    textAlign: "right",
  },
});