"use client";

import {
    useAirtelMoneyPayment,
    useMtnMoneyPayment,
    useSwishPayment,
    useZamtelMoneyPayment,
} from "@/hooks/use-payment";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { checkoutCart, clearCart, fetchCart } from "@/store/slices/cartSlice";
import { createOrder } from "@/store/slices/ordersSlice";
import { paymentService, WaitForPaymentResult } from "@/services/api/payments";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
    Alert,
    AppState,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import {
    SafeAreaView,
} from "react-native-safe-area-context";

const PAYMENT_METHODS = [
  {
    id: "card",
    name: "Credit/Debit Card",
    icon: "card-outline",
    available: false,
  },
  {
    id: "bank",
    name: "Bank Transfer",
    icon: "business-outline",
    available: false,
  },
  {
    id: "mtn",
    name: "MTN Mobile Money",
    icon: "phone-portrait-outline",
    available: true,
  },
  {
    id: "airtel",
    name: "Airtel Money",
    icon: "phone-portrait-outline",
    available: true,
  },
  {
    id: "zamtel",
    name: "Zamtel Kwacha",
    icon: "phone-portrait-outline",
    available: true,
  },
  {
    id: "swish",
    name: "Swish",
    icon: "phone-portrait-outline",
    available: true,
  },
  {
    id: "cod",
    name: "Cash on Delivery",
    icon: "cash-outline",
    available: true,
  },
];

export default function CheckoutScreen() {
  const cart = useAppSelector((s) => s.cart.cart);
  const items = cart?.items || [];
  const totalPrice = items.reduce(
    (sum, it) => (Number(it.price) || 0) * (Number(it.quantity) || 0) + sum,
    0,
  );

  const total = totalPrice;

  const dispatch = useAppDispatch();
  const orderLoading = useAppSelector((s) => s.orders.loading);

  // Payment hooks
  const {
    initiateAirtelMoneyPayment,
    loading: airtelLoading,
  } = useAirtelMoneyPayment();

  const {
    initiateMtnMoneyPayment,
    loading: mtnLoading,
  } = useMtnMoneyPayment();

  const {
    initiateZamtelMoneyPayment,
    loading: zamtelLoading,
  } = useZamtelMoneyPayment();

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
  const [selectedPayment, setSelectedPayment] = useState("cod");
  const [promoCode, setPromoCode] = useState("");

  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCVV, setCardCVV] = useState("");
  const [cardName, setCardName] = useState("");

  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");

  const [airtelPhoneNumber, setAirtelPhoneNumber] = useState("");
  const [mtnPhoneNumber, setMtnPhoneNumber] = useState("");
  const [zamtelPhoneNumber, setZamtelPhoneNumber] = useState("");
  const [swishPhoneNumber, setSwishPhoneNumber] = useState("");

  // Swish in-flight payment tracking (for background/foreground handling)
  const swishInFlight = useRef(false);
  const swishPaymentId = useRef<number | null>(null);
  const swishStopRef = useRef<{
    stop: boolean;
    result?: WaitForPaymentResult;
  }>({ stop: false });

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

  // delivery fee removed per recent requirements
  // (total variable is now defined earlier to include service charge)

  const handlePlaceOrder = async () => {
    if (!items || items.length === 0) {
      Alert.alert(
        "Error",
        "Your cart is empty. Please add items before checkout.",
      );
      return;
    }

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

    if (selectedPayment === "airtel") {
      if (!airtelPhoneNumber) {
        Alert.alert("Error", "Please enter your Airtel Money phone number");
        return;
      }
      if (airtelPhoneNumber.length < 10) {
        Alert.alert("Error", "Please enter a valid phone number");
        return;
      }
    }

    if (selectedPayment === "mtn") {
      if (!mtnPhoneNumber) {
        Alert.alert("Error", "Please enter your MTN Mobile Money phone number");
        return;
      }
      if (mtnPhoneNumber.length < 10) {
        Alert.alert("Error", "Please enter a valid phone number");
        return;
      }
    }

    if (selectedPayment === "zamtel") {
      if (!zamtelPhoneNumber) {
        Alert.alert("Error", "Please enter your Zamtel Kwacha phone number");
        return;
      }
      if (zamtelPhoneNumber.length < 10) {
        Alert.alert("Error", "Please enter a valid phone number");
        return;
      }
    }

    if (selectedPayment === "swish") {
      if (!/^260\d{9}$/.test(swishPhoneNumber)) {
        Alert.alert(
          "Invalid number",
          "Enter the number in 260XXXXXXXXX format.",
        );
        return;
      }
    }

    try {
      // Handle mobile money payments separately - create order first, then initiate payment
      if (selectedPayment === "airtel") {
        try {
          // First create the order using checkoutCart (same as other payments)
          const orderResult = await dispatch(
            checkoutCart({
              cartId: cart!.id,
              shipping_address: `${address}, ${landmark}`,
              billing_address: `${address}, ${landmark}`,
            }),
          ).unwrap();

          console.log("Order created for Airtel Money payment:", orderResult);

          // Refresh cart state from server (server should have cleared it)
          try {
            await dispatch(fetchCart()).unwrap();
            console.log("Cart refreshed after checkout");
          } catch (e) {
            console.log("Failed to refresh cart after checkout", e);
          }

          // Now initiate Airtel Money payment with the created order ID
          await initiateAirtelMoneyPayment({
            order_id: orderResult.id,
            amount: total,
            phone_number: airtelPhoneNumber,
            customer_email: phone,
            customer_name: `${firstName} ${lastName}`,
            currency: "INR",
          });

          Alert.alert(
            "Payment Initiated",
            "Your Airtel Money payment has been initiated. Please complete the transaction on your phone.",
            [
              {
                text: "Track Order",
                onPress: () => router.replace(`/order/${orderResult.id}`),
              },
            ],
          );
          return;
        } catch (airtelErr: any) {
          console.log("Airtel Money payment error:", airtelErr);
          Alert.alert(
            "Airtel Money Error",
            airtelErr?.message || "Failed to initiate Airtel Money payment",
          );
          return;
        }
      }

      if (selectedPayment === "mtn") {
        try {
          // First create the order using checkoutCart (same as other payments)
          const orderResult = await dispatch(
            checkoutCart({
              cartId: cart!.id,
              shipping_address: `${address}, ${landmark}`,
              billing_address: `${address}, ${landmark}`,
            }),
          ).unwrap();

          console.log(
            "Order created for MTN Mobile Money payment:",
            orderResult,
          );

          // Refresh cart state from server (server should have cleared it)
          try {
            await dispatch(fetchCart()).unwrap();
            console.log("Cart refreshed after checkout");
          } catch (e) {
            console.log("Failed to refresh cart after checkout", e);
          }

          // Now initiate MTN Mobile Money payment with the created order ID
          await initiateMtnMoneyPayment({
            order_id: orderResult.id,
            amount: total,
            phone_number: mtnPhoneNumber,
            customer_email: phone,
            customer_name: `${firstName} ${lastName}`,
            currency: "ZMW",
          });

          Alert.alert(
            "Payment Initiated",
            "Your MTN Mobile Money payment has been initiated. Please complete the transaction on your phone.",
            [
              {
                text: "Track Order",
                onPress: () => router.replace(`/order/${orderResult.id}`),
              },
            ],
          );
          return;
        } catch (mtnErr: any) {
          console.log("MTN Mobile Money payment error:", mtnErr);
          Alert.alert(
            "MTN Mobile Money Error",
            mtnErr?.message || "Failed to initiate MTN Mobile Money payment",
          );
          return;
        }
      }

      if (selectedPayment === "zamtel") {
        try {
          // First create the order using checkoutCart (same as other payments)
          const orderResult = await dispatch(
            checkoutCart({
              cartId: cart!.id,
              shipping_address: `${address}, ${landmark}`,
              billing_address: `${address}, ${landmark}`,
            }),
          ).unwrap();

          console.log("Order created for Zamtel Kwacha payment:", orderResult);

          // Refresh cart state from server (server should have cleared it)
          try {
            await dispatch(fetchCart()).unwrap();
            console.log("Cart refreshed after checkout");
          } catch (e) {
            console.log("Failed to refresh cart after checkout", e);
          }

          // Now initiate Zamtel Kwacha payment with the created order ID
          await initiateZamtelMoneyPayment({
            order_id: orderResult.id,
            amount: total,
            phone_number: zamtelPhoneNumber,
            customer_email: phone,
            customer_name: `${firstName} ${lastName}`,
            currency: "ZMW",
          });

          Alert.alert(
            "Payment Initiated",
            "Your Zamtel Kwacha payment has been initiated. Please complete the transaction on your phone.",
            [
              {
                text: "Track Order",
                onPress: () => router.replace(`/order/${orderResult.id}`),
              },
            ],
          );
          return;
        } catch (zamtelErr: any) {
          console.log("Zamtel Kwacha payment error:", zamtelErr);
          Alert.alert(
            "Zamtel Kwacha Error",
            zamtelErr?.message || "Failed to initiate Zamtel Kwacha payment",
          );
          return;
        }
      }

      const mappedItems = items.map((it) => ({
        product: it.product,
        quantity: it.quantity,
        unit_price: Number(it.unit_price || it.price),
      }));

      if (selectedPayment === "swish") {
        if (swishInFlight.current) {
          Alert.alert("Payment in progress", "Please wait for the current payment to finish.");
          return;
        }
        try {
          const orderResult = await dispatch(
            checkoutCart({
              cartId: cart!.id,
              shipping_address: `${address}, ${landmark}`,
              billing_address: `${address}, ${landmark}`,
            }),
          ).unwrap();

          try {
            await dispatch(fetchCart()).unwrap();
          } catch (e) {
            console.log("Failed to refresh cart after checkout", e);
          }

          const response = await initiateSwishPayment({
            order_id: orderResult.id,
            subscriber_number: swishPhoneNumber,
            flow: "ussd",
            // Stable idempotency key: re-initiating for this order returns
            // the same payment instead of creating a duplicate.
            idempotencyKey: `swish-order-${orderResult.id}`,
          });

          swishInFlight.current = true;
          swishPaymentId.current = response.id;
          swishStopRef.current = { stop: false };

          const finalResult = await waitForPayment(response.id, {
            shouldStop: shouldStopSwishPolling,
          });

          swishInFlight.current = false;
          swishPaymentId.current = null;

          const result: WaitForPaymentResult | undefined =
            finalResult.stopped ? swishStopRef.current.result : finalResult;

          swishStopRef.current = { stop: false };

          if (result?.successful) {
            Alert.alert(
              "Payment Successful",
              "Your Swish payment has been completed.",
              [
                {
                  text: "Track Order",
                  onPress: () => router.replace(`/order/${orderResult.id}`),
                },
              ],
            );
          } else if (finalResult.timedOut) {
            Alert.alert(
              "Payment Pending",
              "The payment is still pending. You can check it again from your orders.",
              [
                {
                  text: "Track Order",
                  onPress: () => router.replace(`/order/${orderResult.id}`),
                },
              ],
            );
          } else {
            Alert.alert(
              "Payment Failed",
              result?.payment?.error_message ||
                "The payment was unsuccessful.",
              [
                {
                  text: "Track Order",
                  onPress: () => router.replace(`/order/${orderResult.id}`),
                },
              ],
            );
          }
          return;
        } catch (swishErr: any) {
          swishInFlight.current = false;
          swishPaymentId.current = null;
          swishStopRef.current = { stop: false };
          console.log("Swish payment error:", swishErr);
          Alert.alert(
            "Swish Error",
            swishErr?.message || "Failed to initiate Swish payment",
          );
          return;
        }
      }

      console.log("Cart state:", cart);
      console.log("Items array:", items);
      console.log("Items being sent:", JSON.stringify(mappedItems, null, 2));

      try {
        const result = await dispatch(
          checkoutCart({
            cartId: cart!.id,
            shipping_address: `${address}, ${landmark}`,
            billing_address: `${address}, ${landmark}`,
          }),
        ).unwrap();

        console.log("Order created (server-side):", result);

        // Refresh cart state from server (server should have cleared it)
        try {
          await dispatch(fetchCart()).unwrap();
          console.log("Cart refreshed after checkout");
        } catch (e) {
          console.log("Failed to refresh cart after checkout", e);
        }

        Alert.alert(
          "Order Placed!",
          "Your order has been placed successfully",
          [
            {
              text: "Track Order",
              onPress: () => router.replace(`/order/${result.id}`),
            },
          ],
        );
      } catch (err: any) {
        console.log("Checkout endpoint error:", err);
        const isNotFound =
          err?.status === 404 ||
          (err?.message && String(err.message).includes("404")) ||
          (err?.data &&
            typeof err.data === "string" &&
            err.data.includes("Page not found"));

        if (isNotFound) {
          // Fallback: create order via /orders/ endpoint (client-driven)
          try {
            const mappedItems = items.map((it) => ({
              product: it.product,
              quantity: it.quantity,
              unit_price: Number(it.unit_price || it.price),
            }));

            const result = await dispatch(
              createOrder({
                items: mappedItems,
                shipping_address: `${address}, ${landmark}`,
                billing_address: `${address}, ${landmark}`,
                payment_method: selectedPayment,
              }),
            ).unwrap();

            // Clear cart client-side
            if (cart?.id) {
              await dispatch(clearCart(cart.id)).unwrap();
            }

            Alert.alert(
              "Order Placed!",
              "Your order has been placed successfully",
              [
                {
                  text: "Track Order",
                  onPress: () => router.replace(`/order/${result.id}`),
                },
              ],
            );
            return;
          } catch (e: any) {
            console.log("Fallback createOrder failed:", e);
            Alert.alert("Error", e?.message || "Failed to place order");
            return;
          }
        }

        Alert.alert("Error", err?.message || "Failed to place order");
      }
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

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Payment Method</Text>

              {PAYMENT_METHODS.map((method) => (
                <TouchableOpacity
                  key={method.id}
                  style={[
                    styles.paymentOption,
                    selectedPayment === method.id && styles.paymentOptionActive,
                    !method.available && styles.paymentOptionDisabled,
                  ]}
                  onPress={() =>
                    method.available
                      ? setSelectedPayment(method.id)
                      : Alert.alert(
                          "Coming Soon",
                          `${method.name} will be available soon.`,
                        )
                  }
                  disabled={!method.available}
                >
                  <View style={styles.paymentLeft}>
                    <Ionicons
                      name={method.icon as any}
                      size={24}
                      color={method.available ? "#000" : "#999"}
                    />
                    <Text
                      style={[
                        styles.paymentName,
                        !method.available && styles.textDisabled,
                      ]}
                    >
                      {method.name}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.radio,
                      selectedPayment === method.id && styles.radioActive,
                      !method.available && styles.radioDisabled,
                    ]}
                  >
                    {selectedPayment === method.id && method.available && (
                      <View style={styles.radioDot} />
                    )}
                  </View>
                  {!method.available && (
                    <Text style={styles.comingSoonText}>Coming Soon</Text>
                  )}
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

              {selectedPayment === "airtel" && (
                <View style={styles.paymentForm}>
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>
                      Airtel Money Phone Number *
                    </Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Enter your registered Airtel Money number"
                      value={airtelPhoneNumber}
                      onChangeText={setAirtelPhoneNumber}
                      keyboardType="phone-pad"
                      placeholderTextColor="#999"
                    />
                  </View>

                  <View style={styles.bankInfo}>
                    <Ionicons
                      name="information-circle-outline"
                      size={20}
                      color="#666"
                    />
                    <Text style={styles.bankInfoText}>
                      Payment will be initiated to your Airtel Money account.
                      You will receive a prompt on your phone to confirm.
                    </Text>
                  </View>
                </View>
              )}

              {selectedPayment === "mtn" && (
                <View style={styles.paymentForm}>
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>
                      MTN Mobile Money Phone Number *
                    </Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Enter your registered MTN Mobile Money number"
                      value={mtnPhoneNumber}
                      onChangeText={setMtnPhoneNumber}
                      keyboardType="phone-pad"
                      placeholderTextColor="#999"
                    />
                  </View>

                  <View style={styles.bankInfo}>
                    <Ionicons
                      name="information-circle-outline"
                      size={20}
                      color="#666"
                    />
                    <Text style={styles.bankInfoText}>
                      Payment will be initiated to your MTN Mobile Money
                      account. You will receive a prompt on your phone to
                      confirm.
                    </Text>
                  </View>
                </View>
              )}

              {selectedPayment === "zamtel" && (
                <View style={styles.paymentForm}>
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>
                      Zamtel Kwacha Phone Number *
                    </Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Enter your registered Zamtel Kwacha number"
                      value={zamtelPhoneNumber}
                      onChangeText={setZamtelPhoneNumber}
                      keyboardType="phone-pad"
                      placeholderTextColor="#999"
                    />
                  </View>

                  <View style={styles.bankInfo}>
                    <Ionicons
                      name="information-circle-outline"
                      size={20}
                      color="#666"
                    />
                    <Text style={styles.bankInfoText}>
                      Payment will be initiated to your Zamtel Kwacha account.
                      You will receive a prompt on your phone to confirm.
                    </Text>
                  </View>
                </View>
              )}

              {selectedPayment === "swish" && (
                <View style={styles.paymentForm}>
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>
                      Swish Number *
                    </Text>
                    <TextInput
                      style={styles.input}
                      placeholder="260978905095"
                      value={swishPhoneNumber}
                      onChangeText={setSwishPhoneNumber}
                      keyboardType="phone-pad"
                      placeholderTextColor="#999"
                    />
                  </View>

                  <View style={styles.bankInfo}>
                    <Ionicons
                      name="information-circle-outline"
                      size={20}
                      color="#666"
                    />
                    <Text style={styles.bankInfoText}>
                      Use the Zambian format 260XXXXXXXXX. Swish will send a
                      USSD authorization prompt to your phone. Approve the
                      request there to complete the payment.
                    </Text>
                  </View>
                </View>
              )}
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
                        K
                        {(
                          Number(item.price) * Number(item.quantity)
                        ).toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              <View style={styles.summaryRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>
                  K
                  {total.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.placeOrderButton}
            onPress={handlePlaceOrder}
            disabled={
              orderLoading || airtelLoading || mtnLoading || zamtelLoading || swishLoading
            }
          >
            <Text style={styles.placeOrderText}>
              {swishLoading
                ? "Processing Swish..."
                : airtelLoading
                  ? "Processing Airtel Money..."
                  : mtnLoading
                    ? "Processing MTN Mobile Money..."
                    : zamtelLoading
                      ? "Processing Zamtel Kwacha..."
                      : orderLoading
                        ? "Placing Order..."
                        : "Place Order"}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
    opacity: 0.7,
    backgroundColor: "#fafafa",
  },
  radioDisabled: {
    borderColor: "#ddd",
  },
  textDisabled: {
    color: "#999",
  },
  comingSoonText: {
    color: "#999",
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 8,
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
    backgroundColor: "#f8f8f8",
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
