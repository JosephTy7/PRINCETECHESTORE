"use client";

import { useMarketplace } from "@/contexts/marketplace-context";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchSellerOrders,
  updateSellerOrderStatus,
} from "@/store/slices/marketplaceSlice";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type OrderFilter = "all" | "pending" | "processing" | "completed" | "cancelled";

const FILTERS: { label: string; value: OrderFilter }[] = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Processing", value: "processing" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

const STATUS_COLORS: Record<string, string> = {
  pending: "#F59E0B",
  processing: "#3B82F6",
  completed: "#10B981",
  cancelled: "#EF4444",
};

export default function SellerOrdersScreen() {
  const { currentSeller } = useMarketplace();
  const dispatch = useAppDispatch();
  const { sellerOrders } = useAppSelector((s) => s.marketplace);
  const [activeFilter, setActiveFilter] = useState<OrderFilter>("all");

  useEffect(() => {
    if (currentSeller?.id) {
      dispatch(fetchSellerOrders(currentSeller.id));
    }
  }, [currentSeller?.id, dispatch]);

  const filteredOrders =
    activeFilter === "all"
      ? sellerOrders
      : sellerOrders.filter((o) => o.status === activeFilter);

  const handleStatusUpdate = (orderId: string, newStatus: any) => {
    Alert.alert(
      "Update Order Status",
      `Change status to ${newStatus}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Update",
          onPress: async () => {
            try {
              await dispatch(
                updateSellerOrderStatus({ orderId, status: newStatus })
              ).unwrap();
              Alert.alert("Success", "Order status updated");
            } catch (err) {
              Alert.alert("Error", "Failed to update order");
            }
          },
        },
      ]
    );
  };

  const getNextStatus = (current: string): { label: string; value: string } | null => {
    switch (current) {
      case "pending":
        return { label: "Start Processing", value: "processing" };
      case "processing":
        return { label: "Mark Completed", value: "completed" };
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#1a1a1a" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Orders</Text>
        </View>
        <Text style={styles.orderCount}>{filteredOrders.length} orders</Text>
      </View>

      {/* Filters */}
      <View style={styles.filtersRow}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f.value}
            style={[
              styles.filterChip,
              activeFilter === f.value && styles.filterChipActive,
            ]}
            onPress={() => setActiveFilter(f.value)}
          >
            <Text
              style={[
                styles.filterChipText,
                activeFilter === f.value && styles.filterChipTextActive,
              ]}
            >
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Orders List */}
      <FlatList
        data={filteredOrders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={64} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>No orders found</Text>
            <Text style={styles.emptySubtitle}>
              {activeFilter === "all"
                ? "You haven't received any orders yet"
                : `No ${activeFilter} orders`}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.orderCard}>
            <View style={styles.orderHeader}>
              <View>
                <Text style={styles.orderNumber}>{item.orderNumber}</Text>
                <Text style={styles.orderDate}>
                  {new Date(item.createdAt).toLocaleDateString("en-ZM", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </Text>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: `${STATUS_COLORS[item.status]}15` },
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    { color: STATUS_COLORS[item.status] },
                  ]}
                >
                  {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                </Text>
              </View>
            </View>

            <View style={styles.orderItems}>
              {item.items.map((orderItem, idx) => (
                <View key={idx} style={styles.orderItemRow}>
                  <View style={styles.itemImagePlaceholder}>
                    <Ionicons name="cube" size={16} color="#9CA3AF" />
                  </View>
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName} numberOfLines={1}>
                      {orderItem.productName}
                    </Text>
                    <Text style={styles.itemQty}>x{orderItem.quantity}</Text>
                  </View>
                  <Text style={styles.itemPrice}>
                    ZMW {(orderItem.price * orderItem.quantity).toLocaleString()}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.orderFooter}>
              <View>
                <Text style={styles.customerName}>{item.customerName}</Text>
                <Text style={styles.paymentMethod}>{item.paymentMethod}</Text>
              </View>
              <View style={styles.orderTotal}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalAmount}>
                  ZMW {item.total.toLocaleString()}
                </Text>
              </View>
            </View>

            {item.status !== "completed" && item.status !== "cancelled" && (
              <TouchableOpacity
                style={styles.updateButton}
                onPress={() => {
                  const next = getNextStatus(item.status);
                  if (next) handleStatusUpdate(item.id, next.value);
                }}
              >
                <Text style={styles.updateButtonText}>
                  {getNextStatus(item.status)?.label || "Update Status"}
                </Text>
              </TouchableOpacity>
            )}
          </View>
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
  orderCount: {
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "500",
  },
  filtersRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
  },
  filterChipActive: {
    backgroundColor: "#EEF2FF",
  },
  filterChipText: {
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "500",
  },
  filterChipTextActive: {
    color: "#4F46E5",
    fontWeight: "600",
  },
  listContent: {
    padding: 16,
  },
  orderCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    gap: 12,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  orderNumber: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1a1a1a",
  },
  orderDate: {
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },
  orderItems: {
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    paddingTop: 10,
    gap: 8,
  },
  orderItemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  itemImagePlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  itemInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  itemName: {
    fontSize: 13,
    color: "#374151",
    flex: 1,
  },
  itemQty: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  itemPrice: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  orderFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    paddingTop: 10,
  },
  customerName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },
  paymentMethod: {
    fontSize: 11,
    color: "#9CA3AF",
  },
  orderTotal: {
    alignItems: "flex-end",
  },
  totalLabel: {
    fontSize: 11,
    color: "#9CA3AF",
  },
  totalAmount: {
    fontSize: 16,
    fontWeight: "700",
    color: "#4F46E5",
  },
  updateButton: {
    backgroundColor: "#EEF2FF",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  updateButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#4F46E5",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 48,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#374151",
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#9CA3AF",
    textAlign: "center",
  },
});