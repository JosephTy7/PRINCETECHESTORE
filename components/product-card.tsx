"use client";

import { store } from "@/store";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { addToCart, fetchCart } from "@/store/slices/cartSlice";
import {
    addToWishlistAPI,
    removeFromWishlistAPI,
} from "@/store/slices/wishlistSlice";
import type { Product } from "@/types/product";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { memo, useCallback, useMemo, useRef } from "react";
import {
    Alert,
    Animated,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

const formatPrice = (p: any) => {
  if (p == null) return "";
  const s = String(p);
  const num = parseFloat(s.replace(/[^\d.-]/g, ""));
  if (isNaN(num)) return s.startsWith("K") ? s : `K${s}`;
  return `K${num.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
};

interface ProductCardProps {
  product: Product;
}

export const ProductCard = memo(function ProductCard({ product }: ProductCardProps) {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const cart = useAppSelector((s) => s.cart.cart);
  const inWishlist = useAppSelector((s) =>
    s.wishlist.items.includes(product.id),
  );
  const scale = useRef(new Animated.Value(1)).current;

  const isComingSoon = useMemo(
    () => product.stock_status === "coming" || product.status === "coming",
    [product.stock_status, product.status],
  );

  const isOutOfStock = useMemo(
    () =>
      !isComingSoon &&
      (product.stock_status === "out" ||
        product.inStock === false ||
        (typeof product.stock === "number" && product.stock <= 0) ||
        product.status === "inactive" ||
        product.status === "archived"),
    [isComingSoon, product.stock_status, product.inStock, product.stock, product.status],
  );

  const handleWishlistToggle = useCallback(() => {
    if (isOutOfStock) {
      Alert.alert("Out of Stock", "Cannot wishlist an unavailable item.");
      return;
    }
    if (!user) {
      Alert.alert("Login Required", "Please login to add items to your wishlist", [
        { text: "Cancel", style: "cancel" },
        { text: "Login", onPress: () => router.push("/(auth)/login") },
      ]);
      return;
    }
    if (inWishlist) {
      dispatch(removeFromWishlistAPI(product.id));
    } else {
      dispatch(addToWishlistAPI(product.id));
    }
  }, [isOutOfStock, user, inWishlist, dispatch, product.id]);

  const handleAddToCart = useCallback(async () => {
    if (!user) {
      Alert.alert("Login Required", "Please login to add items to your cart", [
        { text: "Cancel", style: "cancel" },
        { text: "Login", onPress: () => router.push("/(auth)/login") },
      ]);
      return;
    }
    let cartId = cart?.id;
    if (!cartId) {
      try {
        await dispatch(fetchCart()).unwrap();
        cartId = store.getState().cart.cart?.id;
      } catch {
        Alert.alert("Error", "Failed to load cart");
        return;
      }
    }
    if (!cartId) {
      Alert.alert("Error", "Could not initialize cart");
      return;
    }
    try {
      await dispatch(
        addToCart({ cartId, product: product.id, quantity: 1, unitPrice: product.price }),
      ).unwrap();
      Alert.alert("Added!", `${product.name} added to cart`);
    } catch (err: any) {
      Alert.alert("Error", err?.message || "Failed to add to cart");
    }
  }, [user, cart?.id, dispatch, product.id, product.name, product.price]);

  const onPressIn = useCallback(() => {
    if (Platform.OS === "ios")
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 50 }).start();
  }, [scale]);

  const onPressOut = useCallback(() => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 50 }).start();
  }, [scale]);

  const handleCardPress = useCallback(() => {
    if (isOutOfStock) {
      Alert.alert("Out of Stock", "This item is currently not available.");
      return;
    }
    router.push(`/product/${product.id}`);
  }, [isOutOfStock, product.id]);

  return (
    <Pressable
      onPress={handleCardPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
    >
      <Animated.View
        style={[
          styles.card,
          { transform: [{ scale }], opacity: isOutOfStock ? 0.55 : 1 },
        ]}
      >
        <View style={styles.imageContainer}>
          <Image
            source={
              typeof product.image === "string"
                ? { uri: product.image }
                : product.image
            }
            style={styles.image}
            contentFit="cover"
            cachePolicy="memory-disk"
            recyclingKey={String(product.id)}
          />
          {(isOutOfStock || isComingSoon) && (
            <View style={styles.overlay}>
              <Text style={styles.overlayText}>
                {isComingSoon ? "Coming soon" : "Out of stock"}
              </Text>
            </View>
          )}
          <Pressable
            style={styles.wishlistBtn}
            onPress={handleWishlistToggle}
          >
            <Ionicons
              name={inWishlist ? "heart" : "heart-outline"}
              size={16}
              color={inWishlist ? "#ff0000" : "#6B7280"}
            />
          </Pressable>
        </View>

        <View style={styles.content}>
          <Text style={styles.name} numberOfLines={2}>
            {product.name}
          </Text>

          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatPrice(product.price)}</Text>
            {product.originalPrice && (
              <Text style={styles.originalPrice}>
                {formatPrice(product.originalPrice)}
              </Text>
            )}
          </View>

          <View style={styles.footer}>
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={11} color="#FFB800" />
              <Text style={styles.ratingLabel}>{product.rating ?? 0}</Text>
            </View>
            <Pressable
              style={styles.cartBtn}
              onPress={handleAddToCart}
              hitSlop={8}
            >
              <Ionicons name="cart-outline" size={14} color="#111827" />
            </Pressable>
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    overflow: "hidden",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  imageContainer: {
    position: "relative",
    aspectRatio: 1,
    backgroundColor: "#F5F7FA",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  overlayText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "700",
  },
  wishlistBtn: {
    position: "absolute",
    top: 6,
    right: 6,
    backgroundColor: "#fff",
    borderRadius: 16,
    width: 30,
    height: 30,
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 2,
  },
  content: {
    padding: 10,
    gap: 6,
  },
  name: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
    lineHeight: 17,
    height: 34,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
  },
  price: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
  },
  originalPrice: {
    fontSize: 12,
    color: "#9CA3AF",
    textDecorationLine: "line-through",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  ratingLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#6B7280",
  },
  cartBtn: {
    width: 28,
    height: 28,
    justifyContent: "center",
    alignItems: "center",
  },
});
