"use client";

import { useSwishPayment } from "@/hooks/use-payment";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { checkoutCart, clearCart, fetchCart } from "@/store/slices/cartSlice";
import { createOrder } from "@/store/slices/ordersSlice";
import { paymentService, WaitForPaymentResult } from "@/services/api/payments";
import { Ionicons } from "@expo/vector-icons";
import * as WebBrowser from "expo-web-browser";
import { router } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    AppState,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const TEAL = "rgb(29, 178, 192)";
const BLUE = "rgb(11, 119, 176)";

// Swish is the single aggregator for both mobile money and Visa cards, so both
// are offered under one branded option instead of separate payment methods.
const SWISH_TABS = [
  { id: "mobile", name: "Mobile Money", icon: "phone-portrait-outline" },
  { id: "card", name: "Visa / Card", icon: "card-outline" },
] as const;

const PHONE_RE = /^260\d{9}$/;

const formatK = (value: number) =>
  `K${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

// Normalize a phone number as the user types: strip everything except digits,
// map leading zeros / short numbers to the 260 international format.
const normalizePhoneInput = (raw: string) => {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("260")) return digits.slice(0, 12);
  if (digits.startsWith("0")) return "260" + digits.slice(1, 10);
  if (digits.length === 9) return "260" + digits;
  return digits.slice(0, 12);
};

interface ProcessingState {
  step: "placing" | "redirecting" | "initiating" | "awaiting";
  message: string;
}

interface SuccessState {
  orderId: number;
  title: string;
  message: string;
}

export default function CheckoutScreen() {
  const cart = useAppSelector((s) => s.cart.cart);
  const items = useMemo(() => cart?.items || [], [cart]);
  const total = items.reduce(
    (sum, it) => (Number(it.price) || 0) * (Number(it.quantity) || 0) + sum,
    0,
  );

  const dispatch = useAppDispatch();
  const orderLoading = useAppSelector((s) => s.orders.loading);

  const {
    initiateSwishPayment,
    waitForPayment,
    loading: swishLoading,
  } = useSwishPayment();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [landmark, setLandmark] = useState("");
  const [selectedPayment, setSelectedPayment] = useState<"mobile" | "card" | "cod">("mobile");
  const [swishPhone, setSwishPhone] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [processing, setProcessing] = useState<ProcessingState | null>(null);
  const [success, setSuccess] = useState<SuccessState | null>(null);

  // Swish in-flight payment tracking (for background/foreground handling)
  const swishInFlight = useRef(false);
  const swishPaymentId = useRef<number | null>(null);
  const swishStopRef = useRef<{
    stop: boolean;
    result?: WaitForPaymentResult;
  }>({ stop: false });

  const selectPayment = (id: "mobile" | "card" | "cod") => {
    setSelectedPayment(id);
    // Reuse the delivery phone as the Swish subscriber number when available.
    if (id !== "cod" && !swishPhone && PHONE_RE.test(phone)) {
      setSwishPhone(phone);
    }
  };

  // When the app returns to the foreground while a Swish payment is pending,
  // immediately re-check the payment status.
  useEffect(() => {
    const sub = AppState.addEventListener("change", async (nextState) => {
      if (nextState === "active" && swishInFlight.current && swishPaymentId.current) {
        try {
          const payment = await paymentService.getPaymentStatus(
            swishPaymentId.current,
          );
          if (
            payment.status === "verified" ||
            payment.status === "completed"
          ) {
            swishStopRef.current = {
              stop: true,
              result: { successful: true, payment },
            };
          } else if (
            payment.status === "failed" ||
            payment.status === "cancelled"
          ) {
            swishStopRef.current = {
              stop: true,
              result: { successful: false, payment },
            };
          }
        } catch {
          // Ignore transient errors; polling will continue.
        }
      }
    });
    return () => sub.remove();
  }, []);

  const shouldStopSwishPolling = useCallback(
    () => swishStopRef.current.stop,
    [],
  );

  // Creates the order record once. Falls back to the client-driven order
  // endpoint when the server checkout endpoint is unavailable.
  const createOrderRecord = useCallback(async () => {
    const shipping = `${address}, ${landmark}`;
    try {
      return await dispatch(
        checkoutCart({
          cartId: cart!.id,
          shipping_address: shipping,
          billing_address: shipping,
        }),
      ).unwrap();
    } catch (err: any) {
      const isNotFound =
        err?.status === 404 ||
        (err?.message && String(err.message).includes("404")) ||
        (err?.data &&
          typeof err.data === "string" &&
          err.data.includes("Page not found"));

      if (isNotFound) {
        const mappedItems = items.map((it) => ({
          product: it.product,
          quantity: it.quantity,
          unit_price: Number(it.price),
        }));

        const result = await dispatch(
          createOrder({
            items: mappedItems,
            shipping_address: shipping,
            billing_address: shipping,
            payment_method: selectedPayment,
          }),
        ).unwrap();

        if (cart?.id) {
          await dispatch(clearCart(cart.id)).unwrap();
        }
        return result;
      }
      throw err;
    }
  }, [dispatch, cart, items, address, landmark, selectedPayment]);

  const finishOrder = useCallback((orderId: number) => {
    setProcessing(null);
    setSuccess({
      orderId,
      title: "Order Placed!",
      message: "Your order has been placed successfully.",
    });
  }, []);

  const handlePlaceOrder = async () => {
    if (!items || items.length === 0) {
      Alert.alert("Error", "Your cart is empty. Please add items before checkout.");
      return;
    }

    if (!firstName || !lastName || !phone || !address) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    if (selectedPayment !== "cod" && !PHONE_RE.test(swishPhone)) {
      Alert.alert(
        "Invalid number",
        "Enter the number in 260XXXXXXXXX format.",
      );
      return;
    }

    try {
      setProcessing({ step: "placing", message: "Placing your order…" });

      const orderResult = await createOrderRecord();

      // Refresh cart state from server (server should have cleared it)
      try {
        await dispatch(fetchCart()).unwrap();
      } catch (e) {
        console.log("Failed to refresh cart after checkout", e);
      }

      if (selectedPayment === "cod") {
        finishOrder(orderResult.id);
        return;
      }

      // Swish flows: mobile money (USSD) and Visa card (hosted checkout)
      if (swishInFlight.current) {
        setProcessing(null);
        Alert.alert(
          "Payment in progress",
          "Please wait for the current payment to finish.",
        );
        return;
      }

      const isCard = selectedPayment === "card";

      setProcessing({
        step: isCard ? "redirecting" : "initiating",
        message: isCard
          ? "Preparing secure checkout…"
          : "Requesting payment authorization…",
      });

      const response = await initiateSwishPayment({
        order_id: orderResult.id,
        subscriber_number: swishPhone,
        flow: isCard ? "card" : "ussd",
        idempotencyKey: `swish-order-${orderResult.id}`,
      });

      swishInFlight.current = true;
      swishPaymentId.current = response.id;
      swishStopRef.current = { stop: false };

      if (isCard) {
        const paymentUrl = response.payment_url;
        if (!paymentUrl) {
          throw new Error("Could not retrieve the secure checkout link");
        }
        setProcessing({
          step: "awaiting",
          message: "Complete the payment in your browser, then return here.",
        });
        await WebBrowser.openBrowserAsync(paymentUrl);
      } else {
        setProcessing({
          step: "awaiting",
          message: "Approve the payment request on your phone…",
        });
      }

      const finalResult = await waitForPayment(response.id, {
        shouldStop: shouldStopSwishPolling,
      });

      swishInFlight.current = false;
      swishPaymentId.current = null;

      const result: WaitForPaymentResult | undefined =
        finalResult.stopped ? swishStopRef.current.result : finalResult;
      swishStopRef.current = { stop: false };
      setProcessing(null);

      if (result?.successful) {
        setSuccess({
          orderId: orderResult.id,
          title: "Payment Successful",
          message: "Your payment has been completed. Thank you!",
        });
      } else if (finalResult.timedOut) {
        setSuccess({
          orderId: orderResult.id,
          title: "Payment Pending",
          message:
            "Your payment is still processing. You can check it again from your orders.",
        });
      } else {
        setSuccess({
          orderId: orderResult.id,
          title: "Payment Unsuccessful",
          message:
            result?.payment?.error_message ||
            "The payment was not completed. You can try again from your orders.",
        });
      }
    } catch (err: any) {
      swishInFlight.current = false;
      swishPaymentId.current = null;
      swishStopRef.current = { stop: false };
      setProcessing(null);
      console.log("Checkout error:", err);
      Alert.alert("Error", err?.message || "Failed to place order");
    }
  };

  const isProcessing = processing !== null || swishLoading || orderLoading;
  const isSwish = selectedPayment === "mobile" || selectedPayment === "card";

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={styles.headerSpacer} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.container}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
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
                  placeholder="e.g. 260978905095"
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

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Payment Method</Text>

              {/* Swish Pay: one processor for both mobile money and Visa */}
              <View style={styles.swishCard}>
                <View style={styles.swishHeader}>
                  <View style={styles.swishBrand}>
                    <View style={styles.swishLogo}>
                      <Ionicons name="shield-checkmark" size={20} color="#fff" />
                    </View>
                    <View>
                      <Text style={styles.swishTitle}>Swish Pay</Text>
                      <Text style={styles.swishSubtitle}>
                        Mobile Money & Visa
                      </Text>
                    </View>
                  </View>
                  <View style={styles.secureBadge}>
                    <Ionicons name="lock-closed" size={12} color={BLUE} />
                    <Text style={styles.secureBadgeText}>Secure</Text>
                  </View>
                </View>

                <View style={styles.segment}>
                  {SWISH_TABS.map((tab) => {
                    const active = selectedPayment === tab.id;
                    return (
                      <TouchableOpacity
                        key={tab.id}
                        style={[
                          styles.segmentButton,
                          active && styles.segmentButtonActive,
                        ]}
                        onPress={() => selectPayment(tab.id)}
                      >
                        <Ionicons
                          name={tab.icon}
                          size={18}
                          color={active ? "#fff" : BLUE}
                        />
                        <Text
                          style={[
                            styles.segmentLabel,
                            active && styles.segmentLabelActive,
                          ]}
                        >
                          {tab.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View style={styles.swishBody}>
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>
                      {selectedPayment === "card"
                        ? "Confirmation Phone *"
                        : "Mobile Money Number *"}
                    </Text>
                    <TextInput
                      style={styles.input}
                      placeholder="260978905095"
                      value={swishPhone}
                      onChangeText={(t) => setSwishPhone(normalizePhoneInput(t))}
                      keyboardType="phone-pad"
                      placeholderTextColor="#999"
                    />
                  </View>

                  <View style={styles.bankInfo}>
                    <Ionicons
                      name={
                        selectedPayment === "card"
                          ? "globe-outline"
                          : "phone-portrait-outline"
                      }
                      size={20}
                      color={TEAL}
                    />
                    <Text style={styles.bankInfoText}>
                      {selectedPayment === "card"
                        ? "You will finish on Swish's secure checkout page in your browser — your card details never touch this app."
                        : "Swish sends a USSD authorization prompt to this number — approve it on your phone to complete the payment."}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Cash on Delivery */}
              <TouchableOpacity
                style={[
                  styles.codRow,
                  selectedPayment === "cod" && styles.codRowActive,
                ]}
                onPress={() => selectPayment("cod")}
              >
                <Ionicons
                  name="cash-outline"
                  size={24}
                  color={selectedPayment === "cod" ? "#000" : "#666"}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.paymentName}>Cash on Delivery</Text>
                  <Text style={styles.paymentDetail}>
                    Pay when your order arrives
                  </Text>
                </View>
                <View
                  style={[
                    styles.radio,
                    selectedPayment === "cod" && styles.radioActive,
                  ]}
                >
                  {selectedPayment === "cod" && <View style={styles.radioDot} />}
                </View>
              </TouchableOpacity>
            </View>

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
                      <Text
                        style={{ flex: 1, color: "#333" }}
                        numberOfLines={1}
                      >
                        {item.product_name || `Product ${item.product}`} x
                        {item.quantity}
                      </Text>
                      <Text style={{ color: "#000", fontWeight: "500" }}>
                        {formatK(Number(item.price) * Number(item.quantity))}
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              <View style={styles.summaryRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>{formatK(total)}</Text>
              </View>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          {isSwish && (
            <View style={styles.footerSecureRow}>
              <Ionicons name="shield-checkmark" size={14} color={TEAL} />
              <Text style={styles.footerSecureText}>Powered by Swish Pay</Text>
            </View>
          )}
          <TouchableOpacity
            style={[
              styles.placeOrderButton,
              isProcessing && styles.buttonDisabled,
            ]}
            onPress={handlePlaceOrder}
            disabled={isProcessing}
          >
            <Text style={styles.placeOrderText}>
              {selectedPayment === "cod"
                ? "Place Order"
                : `Pay ${formatK(total)}`}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Processing modal */}
      <Modal
        visible={processing !== null}
        transparent
        animationType="fade"
        onRequestClose={() => {}}
      >
        <View style={styles.overlay}>
          <View style={styles.processingCard}>
            <ActivityIndicator size="large" color={BLUE} />
            <Text style={styles.processingTitle}>
              {processing?.step === "placing"
                ? "Placing your order"
                : processing?.step === "redirecting"
                  ? "Opening secure checkout"
                  : processing?.step === "initiating"
                    ? "Requesting payment"
                    : "Awaiting payment"}
            </Text>
            <Text style={styles.processingText}>{processing?.message}</Text>
            <View style={styles.processingSteps}>
              <View style={styles.stepItem}>
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={processing?.step !== "placing" ? TEAL : "#CBD5E1"}
                />
                <Text style={styles.stepLabel}>Placed</Text>
              </View>
              <View style={styles.stepLine} />
              <View style={styles.stepItem}>
                <Ionicons
                  name={
                    processing?.step === "awaiting"
                      ? "time"
                      : "checkmark-circle"
                  }
                  size={20}
                  color={
                    processing?.step === "awaiting"
                      ? BLUE
                      : processing?.step === "redirecting" ||
                          processing?.step === "initiating"
                        ? TEAL
                        : "#CBD5E1"
                  }
                />
                <Text style={styles.stepLabel}>Authorized</Text>
              </View>
              <View style={styles.stepLine} />
              <View style={styles.stepItem}>
                <Ionicons name="ellipse-outline" size={20} color="#CBD5E1" />
                <Text style={styles.stepLabel}>Confirm</Text>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* Success / result modal */}
      <Modal
        visible={success !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSuccess(null)}
      >
        <View style={styles.overlay}>
          <View style={styles.successCard}>
            <View
              style={[
                styles.successIcon,
                success?.title === "Payment Unsuccessful" ||
                success?.title === "Payment Pending"
                  ? styles.successIconWarn
                  : null,
              ]}
            >
              <Ionicons
                name={
                  success?.title === "Payment Unsuccessful"
                    ? "close"
                    : success?.title === "Payment Pending"
                      ? "time"
                      : "checkmark"
                }
                size={44}
                color="#fff"
              />
            </View>
            <Text style={styles.successTitle}>{success?.title}</Text>
            <Text style={styles.successMessage}>{success?.message}</Text>
            <TouchableOpacity
              style={styles.successPrimary}
              onPress={() => {
                const id = success?.orderId;
                setSuccess(null);
                if (id) router.replace(`/order/${id}`);
              }}
            >
              <Text style={styles.successPrimaryText}>View Order</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.successSecondary}
              onPress={() => {
                setSuccess(null);
                router.replace("/orders");
              }}
            >
              <Text style={styles.successSecondaryText}>Back to Orders</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  swishCard: {
    borderWidth: 1,
    borderColor: "rgba(29,178,192,0.35)",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    backgroundColor: "#fbfefe",
  },
  swishHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  swishBrand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  swishLogo: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: TEAL,
    justifyContent: "center",
    alignItems: "center",
  },
  swishTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#111827",
  },
  swishSubtitle: {
    fontSize: 12,
    color: "#6B7280",
  },
  secureBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(11,119,176,0.1)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  secureBadgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: BLUE,
  },
  segment: {
    flexDirection: "row",
    backgroundColor: "#eef6f7",
    borderRadius: 10,
    padding: 4,
    marginBottom: 16,
  },
  segmentButton: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
  },
  segmentButtonActive: {
    backgroundColor: BLUE,
  },
  segmentLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: BLUE,
  },
  segmentLabelActive: {
    color: "#fff",
  },
  swishBody: {
    gap: 4,
  },
  bankInfo: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: "#f8f8f8",
    padding: 12,
    borderRadius: 8,
  },
  bankInfoText: {
    flex: 1,
    fontSize: 12,
    color: "#6B7280",
    lineHeight: 18,
  },
  codRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#fff",
  },
  codRowActive: {
    borderColor: "#000",
    backgroundColor: "#f8f8f8",
  },
  paymentName: {
    fontSize: 14,
    fontWeight: "500",
    color: "#000",
  },
  paymentDetail: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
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
  footerSecureRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginBottom: 10,
  },
  footerSecureText: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "600",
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
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  processingCard: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 28,
    alignItems: "center",
  },
  processingTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    marginTop: 16,
  },
  processingText: {
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
    marginTop: 6,
    lineHeight: 19,
  },
  processingSteps: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    width: "100%",
  },
  stepItem: {
    alignItems: "center",
    gap: 4,
  },
  stepLabel: {
    fontSize: 10,
    color: "#6B7280",
  },
  stepLine: {
    flex: 1,
    height: 2,
    backgroundColor: "#E2E8F0",
    marginHorizontal: 4,
    marginBottom: 16,
  },
  successCard: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 28,
    alignItems: "center",
  },
  successIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: TEAL,
    justifyContent: "center",
    alignItems: "center",
  },
  successIconWarn: {
    backgroundColor: "#F59E0B",
  },
  successTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginTop: 16,
  },
  successMessage: {
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
    marginTop: 8,
    lineHeight: 19,
    marginBottom: 20,
  },
  successPrimary: {
    width: "100%",
    backgroundColor: "#000",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 8,
  },
  successPrimaryText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  successSecondary: {
    width: "100%",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  successSecondaryText: {
    color: "#6B7280",
    fontSize: 14,
    fontWeight: "600",
  },
});
