"use client";

import { SwipeBackView } from "@/components/swipe-back";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
    fetchCart,
    removeFromCart,
    updateCartItem,
} from "@/store/slices/cartSlice";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useEffect } from "react";
import {
    Alert,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CartScreen() {
  const dispatch = useAppDispatch();
  const cart = useAppSelector((s) => s.cart.cart);
  const products = useAppSelector((s) => s.products.products);
  const user = useAppSelector((s) => s.auth.user);

  useEffect(() => {
    if (user) {
      dispatch(fetchCart());
    }
  }, [dispatch, user]);

  const handleRemove = (itemId: number, productName: string) => {
    Alert.alert("Remove Item", `Remove ${productName} from cart?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => dispatch(removeFromCart({ cartId: cart!.id, itemId })),
      },
    ]);
  };

  const handleCheckout = () => {
    if (!user) {
      Alert.alert("Login Required", "Please login to proceed with checkout", [
        { text: "Cancel", style: "cancel" },
        { text: "Login", onPress: () => router.push("/(auth)/login") },
      ]);
      return;
    }
    router.push("/checkout");
  };

  const items = cart?.items || [];
  const totalPrice = items.reduce((sum, it) => {
    const price = Number(it.price) || 0;
    const qty = Number(it.quantity) || 0;
    return sum + price * qty;
  }, 0);

  const onGoBack = () => {
    if (router.canGoBack && router.canGoBack()) {
      router.back();
    }
  };
  if (items.length === 0) {
    return (
      <SafeAreaView
        style={styles.emptyContainer}
        edges={["top", "left", "right"]}
      >
        <Ionicons name="cart-outline" size={80} color="#ccc" />
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptySubtitle}>
          Add some products to get started
        </Text>
        <TouchableOpacity style={styles.shopButton} onPress={onGoBack}>
          <Text style={styles.shopButtonText}>Continue Shopping</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SwipeBackView>
      <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onGoBack}>
            <Ionicons name="chevron-back" size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Your Cart</Text>
          <View style={{ width: 24 }} />
        </View>
        <FlatList
          data={items}
          keyExtractor={(item, index) => `${item.id}-${item.product}-${index}`}
          contentContainerStyle={styles.list}
        style={styles.listContainer}
        renderItem={({ item }) => (
          <View style={styles.cartItem}>
            <Image
              source={
                typeof item.product_image === "string"
                  ? { uri: item.product_image }
                  : undefined
              }
              style={styles.image}
              contentFit="cover"
              cachePolicy="memory-disk"
              recyclingKey={`cart-${item.product}`}
            />
            <View style={styles.details}>
              <Text style={styles.name} numberOfLines={2}>
                {String(item.product_name || `Product ${item.product}`)}
              </Text>
              {item.product_description && (
                <Text style={styles.description} numberOfLines={2}>
                  {String(item.product_description)}
                </Text>
              )}
              {item.product_rating && (
                <View style={styles.ratingContainer}>
                  <Ionicons name="star" size={14} color="#ffd700" />
                  <Text style={styles.rating}>
                    {(Number(item.product_rating) || 0).toFixed(1)}
                  </Text>
                </View>
              )}
              <Text style={styles.price}>
                K
                {(
                  (Number(item.price) || 0) * (Number(item.quantity) || 0)
                ).toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Text>

              <View style={styles.quantityContainer}>
                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() =>
                    dispatch(
                      updateCartItem({
                        cartId: cart!.id,
                        itemId: item.id,
                        quantity: Math.max(1, item.quantity - 1),
                      }),
                    )
                  }
                >
                  <Ionicons name="remove" size={16} color="#000" />
                </TouchableOpacity>
                <Text style={styles.quantity}>{String(item.quantity)}</Text>
                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() => {
                    const productData = products?.find(
                      (p: any) => p.id === item.product,
                    );
                    const maxStock = Number(productData?.stock);
                    const max = Number.isFinite(maxStock) ? maxStock : Infinity;
                    if (item.quantity + 1 > max) {
                      Alert.alert(
                        "Stock limit",
                        `Only ${max} item${max === 1 ? "" : "s"} in stock`,
                      );
                      return;
                    }
                    dispatch(
                      updateCartItem({
                        cartId: cart!.id,
                        itemId: item.id,
                        quantity: item.quantity + 1,
                      }),
                    );
                  }}
                >
                  <Ionicons name="add" size={16} color="#000" />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={styles.removeButton}
              onPress={() =>
                handleRemove(
                  item.id,
                  String(item.product_name || `Product ${item.product}`),
                )
              }
            >
              <Ionicons name="trash-outline" size={20} color="#ff0000" />
            </TouchableOpacity>
          </View>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.totalContainer}>
          <Text style={styles.totalLabel}>Total:</Text>
          <Text style={styles.totalPrice}>
            K
            {(Number(totalPrice) || 0).toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.checkoutButton}
          onPress={handleCheckout}
        >
          <Text style={styles.checkoutButtonText}>Proceed to Checkout</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
    </SwipeBackView>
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
    paddingVertical: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#000",
  },
  listContainer: {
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
    paddingBottom: 20,
  },
  cartItem: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: "#f5f5f5",
  },
  details: {
    flex: 1,
    marginLeft: 12,
    justifyContent: "space-between",
  },
  name: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
  },
  description: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
  },
  rating: {
    fontSize: 12,
    color: "#666",
    marginLeft: 4,
  },
  price: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000",
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  quantityButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 6,
  },
  quantity: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
    minWidth: 30,
    textAlign: "center",
  },
  removeButton: {
    padding: 8,
  },
  footer: {
    backgroundColor: "#fff",
    padding: 16,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  totalContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  totalLabel: {
    fontSize: 16,
    color: "#666",
  },
  totalPrice: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#000",
  },
  checkoutButton: {
    backgroundColor: "#000",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  checkoutButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
