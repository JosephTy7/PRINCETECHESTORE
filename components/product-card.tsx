"use client";

import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/contexts/toast-context";
import { formatPrice as formatPriceUtil } from "@/lib/utils";
import { store } from "@/store";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { addToCart, fetchCart } from "@/store/slices/cartSlice";
import type { Product as StoreProduct } from "@/store/slices/productsSlice";
import {
    addToWishlistAPI,
    removeFromWishlistAPI,
} from "@/store/slices/wishlistSlice";
import type { Product as AppProduct } from "@/types/product";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
    Alert,
    Animated,
    Image,
    Modal,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

interface ProductCardProps {
  // Accept product objects coming from either the plain app-wide type or
  // the slice-specific type used by the Redux store.  They are largely
  // compatible but the store version marks `image` optional which is why
  // we perform a runtime check later.
  product: AppProduct | StoreProduct;
}

// Wrap in React.memo so that cards only re-render when the `product` prop changes.
// We also add a simple comparison function that only checks by id and stock/status
// since the parent list may supply new objects on each render.
const ProductCardComponent = ({ product }: ProductCardProps) => {
  const dispatch = useAppDispatch();
  const { addToast } = useToast();
  const reduxUser = useAppSelector((s) => s.auth.user);
  const { user: ctxUser } = useAuth();
  const user = reduxUser || ctxUser;
  const cart = useAppSelector((s) => s.cart.cart);
  const inWishlist = useAppSelector((s) =>
    s.wishlist.items.includes(product.id),
  );
  const scale = useRef(new Animated.Value(1)).current;
  const [showImage, setShowImage] = useState(false);

  const formatPrice = (p: any) => {
    if (p == null) return "";
    return formatPriceUtil(p);
  };

  const handleWishlistToggle = () => {
    if (!user) {
      Alert.alert(
        "Login Required",
        "Please login to add items to your wishlist",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Login", onPress: () => router.push("/(auth)/login") },
        ],
      );
      return;
    }

    if (inWishlist) {
      dispatch(removeFromWishlistAPI(product.id));
      addToast("Product removed from wishlist", "info");
    } else {
      dispatch(addToWishlistAPI(product.id));
      addToast("Product added to wishlist successfully!", "success");
    }
  };

  const handleAddToCart = async () => {
    if (!user) {
      Alert.alert("Login Required", "Please login to add items to your cart", [
        { text: "Cancel", style: "cancel" },
        { text: "Login", onPress: () => router.push("/(auth)/login") },
      ]);
      return;
    }

    // If cart is not loaded, fetch it first
    let cartId = cart?.id;
    if (!cartId) {
      try {
        await dispatch(fetchCart()).unwrap();
        // After fetching, get the updated cart from state
        const updatedState = store.getState();
        cartId = updatedState.cart.cart?.id;
      } catch (err: any) {
        addToast("Failed to load cart", "error");
        return;
      }
    }

    if (!cartId) {
      addToast("Could not initialize cart", "error");
      return;
    }

    dispatch(
      addToCart({
        cartId,
        product: product.id,
        quantity: 1,
        unitPrice: product.price,
      }),
    )
      .unwrap()
      .then(() => {
        addToast("Product added to cart successfully!", "success");
      })
      .catch((err: any) => {
        addToast(err?.message || "Failed to add to cart", "error");
      });
  };

  const onPressIn = () => {
    if (Platform.OS === "ios")
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.spring(scale, {
      toValue: 0.98,
      useNativeDriver: true,
      speed: 50,
    }).start();
  };

  const onPressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
    }).start();
  };

  // Check if product is out of stock
  const isOutOfStock = product.stock <= 0 || product.status === "inactive";

  const handleCardPress = () => {
    if (isOutOfStock) {
      addToast("This product is currently out of stock", "warning");
      return;
    }
    router.push(`/product/${product.id}`);
  };

  return (
    <Pressable
      onPress={handleCardPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      android_ripple={{ color: "#eaeaea" }}
    >
      <Animated.View
        style={[
          styles.card,
          { transform: [{ scale }], opacity: isOutOfStock ? 0.6 : 1 },
        ]}
      >
        <View style={styles.imageContainer}>
          {/* support both local requires and remote URIs */}
          <Image
            source={
              // `image` may be undefined in some cases (store type).  Fall back
              // to a blank string so React Native doesn't crash.
              typeof product.image === "string"
                ? { uri: product.image }
                : product.image || ""
            }
            style={styles.image}
          />

          {/* Out of Stock Overlay */}
          {isOutOfStock && (
            <View style={styles.outOfStockOverlay}>
              <Text style={styles.outOfStockText}>Out of Stock</Text>
            </View>
          )}

          <Pressable
            style={styles.wishlistButton}
            onPress={handleWishlistToggle}
            android_ripple={{ color: "#fff" }}
          >
            <Ionicons
              name={inWishlist ? "heart" : "heart-outline"}
              size={20}
              color={inWishlist ? "#ff0000" : "#000"}
            />
          </Pressable>

          <View style={styles.priceBadge}>
            <Text style={styles.priceBadgeText}>
              K{formatPrice(product.price)}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.viewButton}
            onPress={() => setShowImage(true)}
          >
            <Ionicons name="image" size={16} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <Text style={styles.name} numberOfLines={2}>
            {product.name}
          </Text>

          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={14} color="#FFB800" />
            <Text style={styles.rating}>{product.rating}</Text>
            <Text style={styles.reviews}>({product.reviews})</Text>
          </View>
        </View>
      </Animated.View>

      <Modal
        visible={showImage}
        transparent
        animationType="fade"
        onRequestClose={() => setShowImage(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalCloseArea}
            onPress={() => setShowImage(false)}
          />
          <View style={styles.modalContent}>
            <Image
              source={
                typeof product.image === "string"
                  ? { uri: product.image }
                  : product.image
              }
              style={styles.modalImage}
              resizeMode="contain"
            />
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowImage(false)}
            >
              <Ionicons name="close" size={28} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  imageContainer: {
    position: "relative",
    aspectRatio: 1,
    backgroundColor: "#f5f5f5",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  outOfStockOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
  },
  outOfStockText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },
  wishlistButton: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "#fff",
    borderRadius: 20,
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  discountBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "#ff0000",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  discountText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
  },
  priceBadge: {
    position: "absolute",
    bottom: 8,
    left: 8,
    backgroundColor: "rgba(0,0,0,0.65)",
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
  },
  priceBadgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
  viewButton: {
    position: "absolute",
    bottom: 8,
    right: 8,
    backgroundColor: "rgba(0,0,0,0.6)",
    padding: 8,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  actionsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 6,
  },
  buyButton: {
    flex: 1,
    backgroundColor: "#000",
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  buyButtonText: {
    color: "#fff",
    fontWeight: "700",
  },
  content: {
    padding: 12,
  },
  name: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
    marginBottom: 4,
    height: 36,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  rating: {
    fontSize: 12,
    fontWeight: "600",
    color: "#000",
    marginLeft: 4,
  },
  reviews: {
    fontSize: 12,
    color: "#666",
    marginLeft: 2,
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  price: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000",
  },
  originalPrice: {
    fontSize: 12,
    color: "#999",
    textDecorationLine: "line-through",
    marginLeft: 6,
  },
  addButton: {
    backgroundColor: "#FF6B6B",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderRadius: 6,
    gap: 4,
    paddingHorizontal: 12,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalCloseArea: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },
  modalContent: {
    width: "100%",
    height: "80%",
    justifyContent: "center",
    alignItems: "center",
  },
  modalImage: {
    width: "100%",
    height: "100%",
  },
  modalCloseButton: {
    position: "absolute",
    top: 32,
    right: 24,
    backgroundColor: "rgba(0,0,0,0.5)",
    padding: 8,
    borderRadius: 20,
  },
});

// perform a shallow comparison to skip re-renders when only unrelated props change
function areEqual(prev: ProductCardProps, next: ProductCardProps) {
  return (
    prev.product.id === next.product.id &&
    prev.product.price === next.product.price &&
    prev.product.stock === next.product.stock &&
    prev.product.status === next.product.status
  );
}

export const ProductCard = React.memo(ProductCardComponent, areEqual);
