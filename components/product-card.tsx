"use client"

import { store } from "@/store"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { addToCart, fetchCart } from "@/store/slices/cartSlice"
import { addToWishlist, removeFromWishlist } from "@/store/slices/wishlistSlice"
import type { Product } from "@/types/product"
import { Ionicons } from "@expo/vector-icons"
import { router } from "expo-router"
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native"

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const dispatch = useAppDispatch()
  const user = useAppSelector((s) => s.auth.user)
  const cart = useAppSelector((s) => s.cart.cart)
  const inWishlist = useAppSelector((s) => s.wishlist.items.includes(product.id))

  const handleWishlistToggle = () => {
    if (!user) {
      Alert.alert("Login Required", "Please login to add items to your wishlist", [
        { text: "Cancel", style: "cancel" },
        { text: "Login", onPress: () => router.push("/(auth)/login") },
      ])
      return
    }

    if (inWishlist) {
      dispatch(removeFromWishlist(product.id))
    } else {
      dispatch(addToWishlist(product.id))
    }
  }

  const handleAddToCart = async () => {
    if (!user) {
      Alert.alert("Login Required", "Please login to add items to your cart", [
        { text: "Cancel", style: "cancel" },
        { text: "Login", onPress: () => router.push("/(auth)/login") },
      ])
      return
    }

    // If cart is not loaded, fetch it first
    let cartId = cart?.id
    if (!cartId) {
      try {
        await dispatch(fetchCart()).unwrap()
        // After fetching, get the updated cart from state
        const updatedState = store.getState()
        cartId = updatedState.cart.cart?.id
      } catch (err: any) {
        Alert.alert("Error", "Failed to load cart")
        return
      }
    }

    if (!cartId) {
      Alert.alert("Error", "Could not initialize cart")
      return
    }

    dispatch(addToCart({ cartId, product: product.id, quantity: 1, unitPrice: product.price }))
      .unwrap()
      .catch((err: any) => {
        Alert.alert("Error", err?.message || "Failed to add to cart")
      })
  }

  return (
    <TouchableOpacity style={styles.card} onPress={() => router.push(`/product/${product.id}`)} activeOpacity={0.7}>
      <View style={styles.imageContainer}>
        {/* support both local requires and remote URIs */}
        <Image source={typeof product.image === "string" ? { uri: product.image } : product.image} style={styles.image} />
        <TouchableOpacity style={styles.wishlistButton} onPress={handleWishlistToggle}>
          <Ionicons name={inWishlist ? "heart" : "heart-outline"} size={20} color={inWishlist ? "#ff0000" : "#000"} />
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

        <View style={styles.priceContainer}>
          <Text style={styles.price}>K{product.price}</Text>
          {product.originalPrice && <Text style={styles.originalPrice}>K{product.originalPrice}</Text>}
        </View>

        <TouchableOpacity style={styles.addButton} onPress={handleAddToCart}>
          <Ionicons name="cart-outline" size={16} color="#fff" />
          <Text style={styles.addButtonText}>Add</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  )
}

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
    backgroundColor: "#000",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderRadius: 6,
    gap: 4,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
})
