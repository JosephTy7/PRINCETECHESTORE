"use client";

import { PageSkeleton } from "@/components/page-skeleton";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchOrderById } from "@/store/slices/ordersSlice";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const STATUS_STEPS = [
  { key: "pending", label: "Order Placed", icon: "checkmark-circle" },
  { key: "processing", label: "Processing", icon: "time" },
  { key: "shipped", label: "Shipped", icon: "airplane" },
  { key: "delivered", label: "Delivered", icon: "checkmark-done-circle" },
];

export default function OrderTrackingScreen() {
  const { id } = useLocalSearchParams();
  const dispatch = useAppDispatch();
  const order = useAppSelector((s) => s.orders.selectedOrder);
  const loading = useAppSelector((s) => s.orders.loading);
  const orderId = typeof id === "string" ? parseInt(id, 10) : Number(id);

  useEffect(() => {
    if (orderId) {
      dispatch(fetchOrderById(orderId)).catch((err) =>
        console.warn("[OrderDetails] fetchOrderById error", err),
      );
    }
  }, [dispatch, orderId]);

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
        <PageSkeleton />
      </SafeAreaView>
    );
  }

  if (!order) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Order not found</Text>
      </View>
    );
  }

  const currentStepIndex = STATUS_STEPS.findIndex(
    (step) => step.key === order.status,
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            try {
              router.back();
            } catch (e) {
              router.push("/(tabs)");
            }
          }}
        >
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order Details</Text>
        <View style={styles.headerSpacer} />
      </View>
      <ScrollView>
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.orderId}>Order #{order.id}</Text>
            <Text style={styles.orderDate}>
              {new Date(order.created_at).toLocaleDateString()}
            </Text>
          </View>

          <View style={styles.trackingContainer}>
            {STATUS_STEPS.map((step, index) => {
              const isCompleted = index <= currentStepIndex;
              const isCurrent = index === currentStepIndex;

              return (
                <View key={step.key} style={styles.stepContainer}>
                  <View style={styles.stepLeft}>
                    <View
                      style={[
                        styles.stepIcon,
                        isCompleted && styles.stepIconActive,
                      ]}
                    >
                      <Ionicons
                        name={step.icon as any}
                        size={24}
                        color={isCompleted ? "#fff" : "#ccc"}
                      />
                    </View>
                    {index < STATUS_STEPS.length - 1 && (
                      <View
                        style={[
                          styles.stepLine,
                          isCompleted && styles.stepLineActive,
                        ]}
                      />
                    )}
                  </View>

                  <View style={styles.stepRight}>
                    <Text
                      style={[
                        styles.stepLabel,
                        isCurrent && styles.stepLabelActive,
                      ]}
                    >
                      {step.label}
                    </Text>
                    {isCurrent && (
                      <Text style={styles.stepStatus}>Current Status</Text>
                    )}
                  </View>
                </View>
              );
            })}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Order Details</Text>

            {order.items.map((item) => (
              <View key={item.id} style={styles.orderItem}>
                <Text style={styles.itemName}>
                  {item.product_name ||
                    (typeof item.product === "object"
                      ? item.product?.name
                      : `Product ${item.product}`)}
                </Text>
                <View style={styles.itemDetails}>
                  <Text style={styles.itemQuantity}>Qty: {item.quantity}</Text>
                  <Text style={styles.itemPrice}>
                    K
                    {(
                      (Number(item.unit_price) || Number(item.price) || 0) *
                      Number(item.quantity || 0)
                    ).toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </Text>
                </View>
              </View>
            ))}

            <View style={styles.divider} />

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>
                K
                {(Number(order.total) || 0).toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Delivery Information</Text>
            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={20} color="#666" />
              <Text style={styles.infoText}>
                {order.shipping_address || "Not provided"}
              </Text>
            </View>
            {order.payment_method && (
              <View style={styles.infoRow}>
                <Ionicons name="card-outline" size={20} color="#666" />
                <Text style={styles.infoText}>{order.payment_method}</Text>
              </View>
            )}
          </View>

          <TouchableOpacity
            style={styles.button}
            onPress={() => router.push("/(tabs)")}
          >
            <Text style={styles.buttonText}>Continue Shopping</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  headerBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#f5f5f5",
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000",
    flex: 1,
    textAlign: "center",
  },
  headerSpacer: {
    width: 40,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    fontSize: 16,
    color: "#666",
  },
  content: {
    padding: 16,
  },
  header: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  orderId: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 14,
    color: "#666",
  },
  trackingContainer: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  stepContainer: {
    flexDirection: "row",
    marginBottom: 8,
  },
  stepLeft: {
    alignItems: "center",
    marginRight: 16,
  },
  stepIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
    alignItems: "center",
  },
  stepIconActive: {
    backgroundColor: "#000",
  },
  stepLine: {
    width: 2,
    flex: 1,
    backgroundColor: "#f5f5f5",
    marginVertical: 4,
  },
  stepLineActive: {
    backgroundColor: "#000",
  },
  stepRight: {
    flex: 1,
    paddingTop: 12,
  },
  stepLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
  stepLabelActive: {
    color: "#000",
    fontSize: 16,
  },
  stepStatus: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  section: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 16,
  },
  orderItem: {
    marginBottom: 12,
  },
  itemName: {
    fontSize: 14,
    fontWeight: "500",
    color: "#000",
    marginBottom: 4,
  },
  itemDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  itemQuantity: {
    fontSize: 12,
    color: "#666",
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
  },
  divider: {
    height: 1,
    backgroundColor: "#eee",
    marginVertical: 12,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000",
  },
  totalValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: "#666",
    flex: 1,
  },
  button: {
    backgroundColor: "#000",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
});
