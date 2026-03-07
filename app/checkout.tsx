"use client";

import { formatPrice } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { createOrder } from "@/store/slices/ordersSlice";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

const PAYMENT_METHODS = [
  {
    id: "card",
    name: "Credit/Debit Card - Coming Soon",
    icon: "card-outline",
    disabled: true,
  },
  {
    id: "bank",
    name: "Bank Transfer - Coming Soon",
    icon: "business-outline",
    disabled: true,
  },
  {
    id: "mtn",
    name: "MTN Mobile Money - Coming Soon",
    icon: "phone-portrait-outline",
    disabled: true,
  },
  {
    id: "airtel",
    name: "Airtel Money - Coming Soon",
    icon: "phone-portrait-outline",
    disabled: true,
  },
  {
    id: "zamtel",
    name: "Zamtel Kwacha - Coming Soon",
    icon: "phone-portrait-outline",
    disabled: true,
  },
  {
    id: "cod",
    name: "Cash on Delivery",
    icon: "cash-outline",
    disabled: false,
  },
];

export default function CheckoutScreen() {
  const cart = useAppSelector((s) => s.cart.cart);
  const items = cart?.items || [];
  const totalPrice = items.reduce(
    (sum, it) => (Number(it.price) || 0) * (Number(it.quantity) || 0) + sum,
    0,
  );
  const dispatch = useAppDispatch();
  const orderLoading = useAppSelector((s) => s.orders.loading);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [landmark, setLandmark] = useState("");
  const [selectedPayment, setSelectedPayment] = useState("cod");
  const [promoCode, setPromoCode] = useState("");

  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCVV, setCardCVV] = useState("");
  const [cardName, setCardName] = useState("");

  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");

  const total = totalPrice;

  const handlePlaceOrder = async () => {
    if (!firstName || !lastName || !phone || !address) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    if (selectedPayment === "card") {
      if (!cardNumber || !cardExpiry || !cardCVV || !cardName) {
        Alert.alert("Error", "Please fill in all card details");
        return;
      }
      if (cardNumber.replace(/\s/g, "").length !== 16) {
        Alert.alert("Error", "Please enter a valid 16-digit card number");
        return;
      }
      if (cardCVV.length !== 3) {
        Alert.alert("Error", "Please enter a valid 3-digit CVV");
        return;
      }
    }

    if (selectedPayment === "bank") {
      if (!bankName || !accountNumber) {
        Alert.alert("Error", "Please fill in bank transfer details");
        return;
      }
    }

    try {
      const result = await dispatch(
        createOrder({
          items: items.map((it) => ({
            product_id: it.product,
            quantity: it.quantity,
            unit_price: it.unit_price || it.price,
            unit_type: it.unit_type || "small",
          })),
          shipping_address: `${address}, ${landmark}`,
          billing_address: `${address}, ${landmark}`,
          payment_method: selectedPayment,
        }),
      ).unwrap();

      // order created successfully; cart remains until backend endpoint available

      Alert.alert("Order Placed!", "Your order has been placed successfully", [
        {
          text: "Track Order",
          onPress: () => router.replace(`/order/${result.id}`),
        },
      ]);
    } catch (error: any) {
      Alert.alert("Error", error || "Failed to place order");
    }
  };

  const formatCardNumber = (text: string) => {
    const cleaned = text.replace(/\s/g, "");
    const formatted = cleaned.match(/.{1,4}/g)?.join(" ") || cleaned;
    setCardNumber(formatted);
  };

  const formatExpiry = (text: string) => {
    const cleaned = text.replace(/\D/g, "");
    if (cleaned.length >= 2) {
      setCardExpiry(cleaned.slice(0, 2) + "/" + cleaned.slice(2, 4));
    } else {
      setCardExpiry(cleaned);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Delivery Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Delivery Information</Text>

            <View style={styles.row}>
              <View style={[styles.inputGroup, styles.halfWidth]}>
                <Text style={styles.label}>First Name *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter first name"
                  value={firstName}
                  onChangeText={setFirstName}
                />
              </View>

              <View style={[styles.inputGroup, styles.halfWidth]}>
                <Text style={styles.label}>Last Name *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter last name"
                  value={lastName}
                  onChangeText={setLastName}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Phone Number *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter phone number"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Delivery Address *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Enter your delivery address"
                value={address}
                onChangeText={setAddress}
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Landmark (Optional)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Near Manda Hill Mall"
                value={landmark}
                onChangeText={setLandmark}
              />
            </View>
          </View>

          {/* Payment Method */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payment Method</Text>

            {PAYMENT_METHODS.map((method) => (
              <TouchableOpacity
                key={method.id}
                style={[
                  styles.paymentOption,
                  selectedPayment === method.id && styles.paymentOptionActive,
                  method.disabled && styles.paymentOptionDisabled,
                ]}
                onPress={() =>
                  !method.disabled && setSelectedPayment(method.id)
                }
                disabled={method.disabled}
              >
                <View style={styles.paymentLeft}>
                  <Ionicons
                    name={method.icon as any}
                    size={24}
                    color={method.disabled ? "#999" : "#000"}
                  />
                  <Text
                    style={[
                      styles.paymentName,
                      method.disabled && styles.paymentNameDisabled,
                    ]}
                  >
                    {method.name}
                  </Text>
                </View>
                <View
                  style={[
                    styles.radio,
                    selectedPayment === method.id && styles.radioActive,
                  ]}
                >
                  {selectedPayment === method.id && (
                    <View style={styles.radioDot} />
                  )}
                </View>
              </TouchableOpacity>
            ))}

            {selectedPayment === "card" && (
              <View style={styles.paymentForm}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Card Number *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="1234 5678 9012 3456"
                    value={cardNumber}
                    onChangeText={formatCardNumber}
                    keyboardType="number-pad"
                    maxLength={19}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Cardholder Name *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Name on card"
                    value={cardName}
                    onChangeText={setCardName}
                  />
                </View>

                <View style={styles.row}>
                  <View style={[styles.inputGroup, styles.halfWidth]}>
                    <Text style={styles.label}>Expiry Date *</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="MM/YY"
                      value={cardExpiry}
                      onChangeText={formatExpiry}
                      keyboardType="number-pad"
                      maxLength={5}
                    />
                  </View>

                  <View style={[styles.inputGroup, styles.halfWidth]}>
                    <Text style={styles.label}>CVV *</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="123"
                      value={cardCVV}
                      onChangeText={setCardCVV}
                      keyboardType="number-pad"
                      maxLength={3}
                      secureTextEntry
                    />
                  </View>
                </View>
              </View>
            )}

            {selectedPayment === "bank" && (
              <View style={styles.paymentForm}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Bank Name *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g., Zanaco, FNB, Stanbic"
                    value={bankName}
                    onChangeText={setBankName}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Account Number *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter account number"
                    value={accountNumber}
                    onChangeText={setAccountNumber}
                    keyboardType="number-pad"
                  />
                </View>

                <View style={styles.bankInfo}>
                  <Ionicons
                    name="information-circle-outline"
                    size={20}
                    color="#666"
                  />
                  <Text style={styles.bankInfoText}>
                    You will receive bank details via SMS to complete the
                    transfer
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* Promo Code */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Promo Code</Text>
            <View style={styles.promoContainer}>
              <TextInput
                style={styles.promoInput}
                placeholder="Enter promo code"
                value={promoCode}
                onChangeText={setPromoCode}
              />
              <TouchableOpacity style={styles.applyButton}>
                <Text style={styles.applyButtonText}>Apply</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Order Summary */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Order Summary</Text>

            {items.length === 0 ? (
              <Text style={{ color: "#999", marginBottom: 8 }}>
                No items in cart.
              </Text>
            ) : (
              <View style={{ marginBottom: 12 }}>
                {items.map((item) => (
                  <View
                    key={item.id}
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      marginBottom: 4,
                    }}
                  >
                    <Text style={{ flex: 1, color: "#333" }} numberOfLines={1}>
                      {item.product_name || `Product ${item.product}`} x
                      {item.quantity}
                    </Text>
                    <Text style={{ color: "#000", fontWeight: "500" }}>
                      K{formatPrice(Number(item.price) * Number(item.quantity))}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.divider} />

            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>K{formatPrice(total)}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Place Order Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.placeOrderButton,
            orderLoading && styles.buttonDisabled,
          ]}
          onPress={handlePlaceOrder}
          disabled={orderLoading}
        >
          <Text style={styles.placeOrderText}>
            {orderLoading ? "Placing order..." : "Place Order"}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 16,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  halfWidth: {
    flex: 1,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: "#000",
    backgroundColor: "#fff",
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  paymentOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    marginBottom: 12,
  },
  paymentOptionActive: {
    borderColor: "#000",
    backgroundColor: "#f8f8f8",
  },
  paymentOptionDisabled: {
    backgroundColor: "#f5f5f5",
    opacity: 0.6,
  },
  paymentLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  paymentName: {
    fontSize: 14,
    fontWeight: "500",
    color: "#000",
  },
  paymentNameDisabled: {
    color: "#999",
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#ddd",
    justifyContent: "center",
    alignItems: "center",
  },
  radioActive: {
    borderColor: "#000",
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#000",
  },
  paymentForm: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  bankInfo: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: "#f0f8ff",
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  bankInfoText: {
    flex: 1,
    fontSize: 12,
    color: "#666",
    lineHeight: 18,
  },
  promoContainer: {
    flexDirection: "row",
    gap: 8,
  },
  promoInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: "#000",
  },
  applyButton: {
    backgroundColor: "#000",
    paddingHorizontal: 20,
    borderRadius: 8,
    justifyContent: "center",
  },
  applyButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 14,
    color: "#666",
  },
  summaryValue: {
    fontSize: 14,
    color: "#000",
    fontWeight: "500",
  },
  divider: {
    height: 1,
    backgroundColor: "#eee",
    marginVertical: 12,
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
  footer: {
    backgroundColor: "#fff",
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  placeOrderButton: {
    backgroundColor: "#000",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  placeOrderText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
