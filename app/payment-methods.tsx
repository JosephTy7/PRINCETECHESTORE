"use client";

import { SharedHeader } from "@/components/shared-header";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const AVAILABLE_PAYMENT_METHODS = [
  {
    id: "card",
    name: "Credit/Debit Card",
    icon: "card-outline",
    status: "coming_soon",
  },
  {
    id: "bank",
    name: "Bank Transfer",
    icon: "business-outline",
    status: "coming_soon",
  },
  {
    id: "mtn",
    name: "MTN Mobile Money",
    icon: "phone-portrait-outline",
    status: "coming_soon",
  },
  {
    id: "airtel",
    name: "Airtel Money",
    icon: "phone-portrait-outline",
    status: "coming_soon",
  },
  {
    id: "zamtel",
    name: "Zamtel Kwacha",
    icon: "phone-portrait-outline",
    status: "coming_soon",
  },
  {
    id: "cod",
    name: "Cash on Delivery",
    icon: "cash-outline",
    status: "available",
  },
];

export default function PaymentMethodsScreen() {
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);

  return (
    <>
      <SharedHeader title="Payment Methods" showSearch={false} />
      <ScrollView style={styles.container}>
        <View style={styles.content}>
          {/* Available Methods */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Available Payment Methods</Text>

            {AVAILABLE_PAYMENT_METHODS.map((method) => {
              const isAvailable = method.status === "available";
              const isComingSoon = method.status === "coming_soon";

              return (
                <TouchableOpacity
                  key={method.id}
                  style={[
                    styles.methodCard,
                    isComingSoon && styles.methodCardDisabled,
                    selectedMethod === method.id &&
                      !isComingSoon &&
                      styles.methodCardActive,
                  ]}
                  onPress={() => isAvailable && setSelectedMethod(method.id)}
                  disabled={isComingSoon}
                >
                  <View style={styles.methodLeft}>
                    <View style={styles.iconContainer}>
                      <Ionicons
                        name={method.icon as any}
                        size={28}
                        color={isComingSoon ? "#ccc" : "#000"}
                      />
                    </View>
                    <View style={styles.methodInfo}>
                      <Text
                        style={[
                          styles.methodName,
                          isComingSoon && styles.methodNameDisabled,
                        ]}
                      >
                        {method.name}
                      </Text>
                      {isComingSoon && (
                        <Text style={styles.comingSoonBadge}>Coming Soon</Text>
                      )}
                      {isAvailable && (
                        <Text style={styles.availableBadge}>Available</Text>
                      )}
                    </View>
                  </View>
                  {isAvailable && (
                    <View
                      style={[
                        styles.radio,
                        selectedMethod === method.id && styles.radioActive,
                      ]}
                    >
                      {selectedMethod === method.id && (
                        <View style={styles.radioDot} />
                      )}
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Info Section */}
          <View style={styles.infoSection}>
            <View style={styles.infoBox}>
              <Ionicons
                name="information-circle-outline"
                size={24}
                color="#0066cc"
              />
              <Text style={styles.infoText}>
                Currently, only Cash on Delivery is available. More payment
                methods will be added soon!
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 16,
  },
  methodCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: "#eee",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  methodCardActive: {
    borderColor: "#000",
    backgroundColor: "#f8f8f8",
  },
  methodCardDisabled: {
    backgroundColor: "#f5f5f5",
    opacity: 0.6,
  },
  methodLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#f0f0f0",
    justifyContent: "center",
    alignItems: "center",
  },
  methodInfo: {
    flex: 1,
  },
  methodName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
    marginBottom: 4,
  },
  methodNameDisabled: {
    color: "#999",
  },
  comingSoonBadge: {
    fontSize: 12,
    color: "#ff9800",
    fontWeight: "500",
  },
  availableBadge: {
    fontSize: 12,
    color: "#4caf50",
    fontWeight: "500",
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#ddd",
    justifyContent: "center",
    alignItems: "center",
  },
  radioActive: {
    borderColor: "#000",
  },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#000",
  },
  infoSection: {
    marginTop: 24,
  },
  infoBox: {
    backgroundColor: "#e3f2fd",
    borderLeftWidth: 4,
    borderLeftColor: "#0066cc",
    padding: 16,
    borderRadius: 8,
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: "#0066cc",
    lineHeight: 20,
    fontWeight: "500",
  },
});
