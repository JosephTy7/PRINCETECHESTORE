"use client";

import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// initial static methods, will be stored in state for updates
const PAYMENT_METHODS = [
  {
    id: 1,
    type: "card",
    name: "Visa Card",
    detail: "Coming Soon",
    icon: "card-outline",
    color: "rgb(11, 119, 176)",
    available: false,
  },
  {
    id: 2,
    type: "mobile",
    name: "MTN Mobile Money",
    detail: "Available",
    icon: "phone-portrait-outline",
    color: "rgb(29, 178, 192)",
    available: true,
  },
  {
    id: 3,
    type: "mobile",
    name: "Airtel Money",
    detail: "Available",
    icon: "phone-portrait-outline",
    color: "rgb(29, 178, 192)",
    available: true,
  },
  {
    id: 4,
    type: "bank",
    name: "Bank Account",
    detail: "Coming Soon",
    icon: "business-outline",
    color: "rgb(11, 119, 176)",
    available: false,
  },
  {
    id: 5,
    type: "cod",
    name: "Pay on Delivery",
    detail: "Available",
    icon: "cash-outline",
    color: "rgb(29, 178, 192)",
    available: true,
  },
];

export default function PaymentMethodsScreen() {
  const [methods, setMethods] = useState(PAYMENT_METHODS);

  const addMobileMoney = (provider: string) => {
    Alert.prompt(
      `Add ${provider}`,
      "Enter your phone number",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Add",
          onPress: (number) => {
            if (number) {
              setMethods((m) => [
                ...m,
                {
                  id: Date.now(),
                  type: "mobile",
                  name: `${provider} (${number})`,
                  detail: "Added",
                  icon: "phone-portrait-outline",
                  color: "rgb(29, 178, 192)",
                  available: true,
                },
              ]);
            }
          },
        },
      ],
      "plain-text",
    );
  };

  const handleAddPaymentMethod = () => {
    Alert.alert("Add Payment Method", "Select payment method type", [
      {
        text: "Credit/Debit Card",
        onPress: () => Alert.alert("Info", "Card addition feature coming soon"),
      },
      {
        text: "Mobile Money",
        onPress: () => {
          Alert.alert("Choose provider", "", [
            {
              text: "MTN Mobile Money",
              onPress: () => addMobileMoney("MTN Mobile Money"),
            },
            {
              text: "Airtel Money",
              onPress: () => addMobileMoney("Airtel Money"),
            },
            {
              text: "Zamtel Kwacha",
              onPress: () => addMobileMoney("Zamtel Kwacha"),
            },
            { text: "Cancel", style: "cancel" },
          ]);
        },
      },
      {
        text: "Bank Account",
        onPress: () => Alert.alert("Info", "Bank account setup coming soon"),
      },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const handleEditPayment = (id: number) => {
    Alert.alert("Edit Payment Method", "Edit or remove this payment method", [
      {
        text: "Edit",
        onPress: () => Alert.alert("Info", "Edit feature coming soon"),
      },
      {
        text: "Remove",
        style: "destructive",
        onPress: () =>
          Alert.alert("Removed", "Payment method has been removed"),
      },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payment Methods</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your Payment Methods</Text>
            <TouchableOpacity onPress={handleAddPaymentMethod}>
              <Ionicons name="add-circle" size={24} color="rgb(29, 178, 192)" />
            </TouchableOpacity>
          </View>

          {methods.map((method) => (
            <TouchableOpacity
              key={method.id}
              style={[
                styles.paymentCard,
                !method.available && styles.paymentCardDisabled,
              ]}
              onPress={() =>
                method.available
                  ? handleEditPayment(method.id)
                  : Alert.alert(
                      "Coming Soon",
                      `${method.name} will be available soon.`,
                    )
              }
              disabled={!method.available}
            >
              <View
                style={[
                  styles.iconContainer,
                  { backgroundColor: method.color + "20" },
                ]}
              >
                <Ionicons
                  name={method.icon}
                  size={28}
                  color={method.available ? method.color : "#999"}
                />
              </View>
              <View style={styles.paymentInfo}>
                <Text
                  style={[
                    styles.paymentName,
                    !method.available && styles.textDisabled,
                  ]}
                >
                  {method.name}
                </Text>
                <Text
                  style={[
                    styles.paymentDetail,
                    !method.available && styles.textDisabled,
                  ]}
                >
                  {method.detail}
                </Text>
              </View>
              {method.available ? (
                <Ionicons name="chevron-forward" size={20} color="#ccc" />
              ) : (
                <Text style={styles.comingSoonText}>Coming Soon</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Accepted Payment Methods</Text>

          <View style={styles.infoCard}>
            <View style={styles.infoIcon}>
              <Ionicons name="card" size={24} color="rgb(29, 178, 192)" />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Credit & Debit Cards</Text>
              <Text style={styles.infoText}>
                Visa, Mastercard, and other major cards
              </Text>
            </View>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.infoIcon}>
              <Ionicons name="phone-portrait" size={24} color="rgb(29, 178, 192)" />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Mobile Money</Text>
              <Text style={styles.infoText}>
                MTN, Airtel, and Zamtel Kwacha
              </Text>
            </View>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.infoIcon}>
              <Ionicons name="cash" size={24} color="rgb(11, 119, 176)" />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Cash on Delivery</Text>
              <Text style={styles.infoText}>Pay when your order arrives</Text>
            </View>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.infoIcon}>
              <Ionicons name="business" size={24} color="rgb(11, 119, 176)" />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Bank Transfer</Text>
              <Text style={styles.infoText}>Direct bank account transfers</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Security</Text>
          <Text style={styles.securityText}>
            All payment information is encrypted and secured with
            industry-leading security protocols. Your data is never shared with
            third parties without your consent.
          </Text>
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#000",
  },
  scrollView: {
    flex: 1,
  },
  section: {
    backgroundColor: "#fff",
    padding: 16,
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000",
  },
  paymentCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#f8f8f8",
    borderRadius: 12,
    marginBottom: 12,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  paymentInfo: {
    flex: 1,
  },
  paymentName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
    marginBottom: 4,
  },
  paymentDetail: {
    fontSize: 13,
    color: "#666",
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 16,
    backgroundColor: "#f8f8f8",
    borderRadius: 12,
    marginBottom: 12,
  },
  infoIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
    backgroundColor: "#fff",
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#000",
    marginBottom: 4,
  },
  infoText: {
    fontSize: 13,
    color: "#666",
    lineHeight: 18,
  },
  securityText: {
    fontSize: 14,
    color: "#666",
    lineHeight: 22,
  },
  paymentCardDisabled: {
    opacity: 0.6,
  },
  textDisabled: {
    color: "#999",
  },
  comingSoonText: {
    color: "#999",
    fontSize: 12,
    fontWeight: "600",
  },
});
