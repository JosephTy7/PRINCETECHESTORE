"use client"

import { View, Text, FlatList, TouchableOpacity, StyleSheet } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { router } from "expo-router"
import { useOrders } from "@/contexts/orders-context"

const STATUS_COLORS = {
  pending: "#FFB800",
  processing: "#2196F3",
  shipped: "#9C27B0",
  delivered: "#4CAF50",
}

const STATUS_LABELS = {
  pending: "Pending",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
}

export default function OrdersScreen() {
  const { orders } = useOrders()

  if (orders.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="receipt-outline" size={80} color="#ccc" />
        <Text style={styles.emptyTitle}>No orders yet</Text>
        <Text style={styles.emptySubtitle}>Start shopping to see your orders here</Text>
        <TouchableOpacity style={styles.shopButton} onPress={() => router.push("/(tabs)")}>
          <Text style={styles.shopButtonText}>Start Shopping</Text>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.orderCard} onPress={() => router.push(`/order/${item.id}`)}>
            <View style={styles.orderHeader}>
              <Text style={styles.orderId}>Order #{item.id}</Text>
              <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[item.status] }]}>
                <Text style={styles.statusText}>{STATUS_LABELS[item.status]}</Text>
              </View>
            </View>

            <Text style={styles.orderDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>

            <View style={styles.orderItems}>
              <Text style={styles.itemsLabel}>{item.items.length} items</Text>
              <Text style={styles.itemsPreview}>
                {item.items
                  .slice(0, 2)
                  .map((i) => i.product.name)
                  .join(", ")}
                {item.items.length > 2 && "..."}
              </Text>
            </View>

            <View style={styles.orderFooter}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>K{item.total.toFixed(2)}</Text>
            </View>

            <View style={styles.orderActions}>
              <TouchableOpacity style={styles.trackButton} onPress={() => router.push(`/order/${item.id}`)}>
                <Text style={styles.trackButtonText}>Track Order</Text>
                <Ionicons name="chevron-forward" size={16} color="#000" />
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#f8f8f8",
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#000",
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 8,
    marginBottom: 24,
  },
  shopButton: {
    backgroundColor: "#000",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  shopButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  list: {
    padding: 16,
  },
  orderCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  orderId: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000",
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#fff",
  },
  orderDate: {
    fontSize: 12,
    color: "#666",
    marginBottom: 12,
  },
  orderItems: {
    marginBottom: 12,
  },
  itemsLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#666",
    marginBottom: 4,
  },
  itemsPreview: {
    fontSize: 14,
    color: "#000",
  },
  orderFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#f5f5f5",
    marginBottom: 12,
  },
  totalLabel: {
    fontSize: 14,
    color: "#666",
  },
  totalValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000",
  },
  orderActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  trackButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  trackButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
  },
})
