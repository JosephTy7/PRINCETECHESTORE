"use client";

import { ProductDetailSkeleton } from "@/components/page-skeleton";
import { SwipeBackView } from "@/components/swipe-back";
import { SimilarProductsSection } from "@/components/similar-products-section";
import { ViewHistorySection } from "@/components/view-history-section";
import { formatPrice } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
    addToCart as addToCartThunk,
    fetchCart,
} from "@/store/slices/cartSlice";
import { fetchProductById } from "@/store/slices/productsSlice";
import { submitReview } from "@/store/slices/reviewsSlice";
import {
    addToViewHistory,
    clearViewHistory,
} from "@/store/slices/viewHistorySlice";
import {
    addToWishlistAPI,
    fetchWishlist,
    removeFromWishlistAPI,
} from "@/store/slices/wishlistSlice";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams();
  const dispatch = useAppDispatch();
  const productId = typeof id === "string" ? parseInt(id, 10) : Number(id);
  const selectedProduct = useAppSelector((s) => s.products.selectedProduct);
  const loading = useAppSelector((s) => s.products.loading);
  const cart = useAppSelector((s) => s.cart.cart);
  const wishlist = useAppSelector((s) => s.wishlist.items);
  const user = useAppSelector((s) => s.auth.user);
  const authInitialized = useAppSelector((s) => s.auth.isInitialized);

  // Get all products and view history for recommendations
  const products = useAppSelector((s) => s.products.products);
  const viewHistory = useAppSelector((s) => s.viewHistory.items);

  const [quantity, setQuantity] = useState(1);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  useEffect(() => {
    if (productId) {
      dispatch(fetchProductById(productId))
        .unwrap()
        .then((product: any) => {
          // Add to view history when product is fetched
          dispatch(
            addToViewHistory({
              id: product.id,
              name: product.name,
              price: product.price,
              image: product.image,
              category: product.category,
            }),
          );
        })
        .catch((err: any) =>
          console.warn("[ProductDetails] fetchProductById error", err),
        );

      // fetch cart and wishlist only if user is authenticated AND auth is initialized
      if (authInitialized && user) {
        console.debug(
          "[ProductDetails] Auth initialized and user present, fetching cart and wishlist",
        );
        dispatch(fetchCart()).catch((err: any) =>
          console.warn("[ProductDetails] fetchCart error", err),
        );

        dispatch(fetchWishlist()).catch((err: any) =>
          console.warn("[ProductDetails] fetchWishlist error", err),
        );
      }
    }
  }, [dispatch, productId, user, authInitialized]);

  const product = selectedProduct;

  // compute availability and wishlist state **before** any early returns so
  // that hooks remain in the same order on every render.
  const inWishlist = wishlist.includes(product?.id as any);

  const isComingSoon =
    (product &&
      "stock_status" in product &&
      (product as any).stock_status === "coming") ||
    (product && "status" in product && (product as any).status === "coming");

  const isOutOfStock =
    (product &&
      "stock" in product &&
      typeof (product as any).stock === "number" &&
      (product as any).stock <= 0 &&
      !isComingSoon) ||
    (product &&
      "status" in product &&
      ((product as any).status === "inactive" ||
        (product as any).status === "archived"));

  useEffect(() => {
    if (isOutOfStock) {
      setQuantity(0);
    }
  }, [isOutOfStock]);

  if (loading) {
    return (
      <ProductDetailSkeleton />
    );
  }

  if (!product) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Product not found</Text>
      </View>
    );
  }

  const handleAddToCart = async () => {
    if (!user) {
      Alert.alert("Login Required", "Please login to add items to cart", [
        { text: "Cancel", style: "cancel" },
        { text: "Login", onPress: () => router.push("/(auth)/login") },
      ]);
      return;
    }

    if (!cart) {
      Alert.alert("Error", "No cart available");
      return;
    }

    try {
      await dispatch(
        addToCartThunk({
          cartId: cart.id,
          product: product.id,
          quantity,
          unitPrice: product.price,
        }),
      ).unwrap();
      Alert.alert("Success", `${product.name} added to cart!`, [
        {
          text: "Continue Shopping",
          onPress: () => {
            try {
              router.back();
            } catch {
              router.push("/(tabs)");
            }
          },
        },
        { text: "View Cart", onPress: () => router.push("/cart") },
      ]);
    } catch (err: any) {
      Alert.alert("Error", err?.message || "Failed to add to cart");
    }
  };

  const handlePreorder = async () => {
    if (!user) {
      Alert.alert("Login Required", "Please login to pre-order this item", [
        { text: "Cancel", style: "cancel" },
        { text: "Login", onPress: () => router.push("/(auth)/login") },
      ]);
      return;
    }

    if (!cart) {
      Alert.alert("Error", "No cart available");
      return;
    }

    try {
      await dispatch(
        addToCartThunk({
          cartId: cart.id,
          product: product.id,
          quantity,
          unitPrice: product.price,
        }),
      ).unwrap();
      Alert.alert("Success", `${product.name} pre-ordered!`, [
        {
          text: "Continue Shopping",
          onPress: () => {
            try {
              router.back();
            } catch {
              router.push("/(tabs)");
            }
          },
        },
        { text: "View Cart", onPress: () => router.push("/cart") },
      ]);
    } catch (err: any) {
      Alert.alert("Error", err?.message || "Failed to pre-order item");
    }
  };

  const handleBuyNow = async () => {
    if (isOutOfStock) {
      Alert.alert("Out of Stock", "Cannot purchase an unavailable item.");
      return;
    }

    if (isComingSoon) {
      await handlePreorder();
      router.push("/cart");
      return;
    }

    await handleAddToCart();
    router.push("/cart");
  };

  const handleWishlistToggle = async () => {
    if (!user) {
      Alert.alert("Login Required", "Please login to manage your wishlist", [
        { text: "Cancel", style: "cancel" },
        { text: "Login", onPress: () => router.push("/(auth)/login") },
      ]);
      return;
    }

    try {
      if (inWishlist) {
        await dispatch(removeFromWishlistAPI(product.id)).unwrap();
      } else {
        await dispatch(addToWishlistAPI(product.id)).unwrap();
      }
    } catch (error: any) {
      Alert.alert("Error", error || "Failed to update wishlist");
    }
  };

  const handleSubmitReview = async () => {
    if (!user) {
      Alert.alert("Login Required", "Please login to submit a review", [
        { text: "Cancel", style: "cancel" },
        { text: "Login", onPress: () => router.push("/(auth)/login") },
      ]);
      return;
    }

    if (!product || !product.id) {
      Alert.alert("Error", "Product information not available");
      return;
    }

    if (!reviewComment.trim()) {
      Alert.alert("Error", "Please write a review comment");
      return;
    }

    try {
      const productId = Number(product.id);
      if (isNaN(productId)) {
        throw new Error("Invalid product ID");
      }

      await dispatch(
        submitReview({
          productId,
          rating: reviewRating,
          comment: reviewComment,
        }),
      ).unwrap();

      // Reset form state
      setShowReviewForm(false);
      setReviewComment("");
      setReviewRating(5);

      // Refetch product to show new review
      dispatch(fetchProductById(productId));

      // Show success message after a short delay
      setTimeout(() => {
        Alert.alert("Success", "Your review has been submitted!");
      }, 100);
    } catch (error: any) {
      console.error("Review submission failed:", error);
      setTimeout(() => {
        Alert.alert(
          "Error",
          typeof error === "string"
            ? error
            : error?.message || "Failed to submit review",
        );
      }, 100);
    }
  };

  return (
    <SwipeBackView>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            try {
              router.back();
            } catch {
              router.push("/(tabs)");
            }
          }}
        >
          <Ionicons name="arrow-back" size={22} color="rgb(11, 119, 176)" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Product Details</Text>
        <View style={styles.headerSpacer} />
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 140 }}
      >
        <View style={styles.imageContainer}>
          <View style={styles.imageInner}>
            <Image
              source={
                typeof product.image === "string"
                  ? { uri: product.image }
                  : product.image
              }
              style={styles.image}
              contentFit="cover"
              cachePolicy="memory-disk"
              recyclingKey={`product-${product.id}`}
            />
            <TouchableOpacity
              style={styles.wishlistButton}
              onPress={handleWishlistToggle}
            >
              <Ionicons
                name={inWishlist ? "heart" : "heart-outline"}
                size={20}
                color={inWishlist ? "#ff0000" : "#000"}
              />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.content}>
          <Text style={styles.name}>{product.name}</Text>

          <View style={styles.ratingRow}>
            <View style={styles.stars}>
              <Ionicons name="star" size={15} color="#FFB800" />
              <Text style={styles.rating}>{product.rating ?? 0}</Text>
            </View>
            <Text style={styles.reviewCount}>
              {product.userReviews?.length ??
                product.total_reviews ??
                product.reviews ??
                0}{" "}
              reviews
            </Text>
            <View style={styles.stockBadge}>
              <Text style={styles.stockText}>
                {isOutOfStock
                  ? "Out of stock"
                  : isComingSoon
                    ? "Pre-order"
                    : "In stock"}
              </Text>
            </View>
          </View>

          <View style={styles.priceContainer}>
            <Text style={styles.price}>K{formatPrice(product.price)}</Text>
            {product.originalPrice && (
              <Text style={styles.originalPrice}>
                K{formatPrice(product.originalPrice)}
              </Text>
            )}
          </View>

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>{product.description}</Text>
          </View>

          {/* Quantity Selector */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quantity</Text>
            <View
              style={[
                styles.quantityContainer,
                isOutOfStock && styles.disabledSection,
              ]}
            >
              <TouchableOpacity
                style={[
                  styles.qtyBtn,
                  isOutOfStock && styles.disabledButton,
                ]}
                onPress={() => {
                  if (isOutOfStock) return;
                  setQuantity(Math.max(1, quantity - 1));
                }}
                disabled={isOutOfStock}
              >
                <Ionicons name="remove" size={18} color="#fff" />
              </TouchableOpacity>
              <Text style={styles.qtyValue}>{quantity}</Text>
              <TouchableOpacity
                style={[
                  styles.qtyBtn,
                  isOutOfStock && styles.disabledButton,
                ]}
                onPress={() => {
                  if (isOutOfStock) return;
                  const max =
                    "stock" in product &&
                    typeof (product as any).stock === "number"
                      ? Number((product as any).stock)
                      : Infinity;
                  if (quantity < max) {
                    setQuantity(quantity + 1);
                  } else {
                    Alert.alert(
                      "Stock limit",
                      `Only ${max} item${max === 1 ? "" : "s"} in stock`,
                    );
                  }
                }}
                disabled={isOutOfStock}
              >
                <Ionicons name="add" size={18} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Similar Products Section */}
          <SimilarProductsSection
            currentProduct={product}
            allProducts={products}
          />

          {/* View History Section */}
          <ViewHistorySection
            viewHistory={viewHistory}
            onClearHistory={() => dispatch(clearViewHistory())}
          />

          <View style={styles.section}>
            <View style={styles.reviewsHeader}>
              <Text style={styles.sectionTitle}>Customer Reviews</Text>
              <TouchableOpacity
                onPress={() => setShowReviewForm(!showReviewForm)}
              >
                <Text style={styles.writeReviewButton}>Write Review</Text>
              </TouchableOpacity>
            </View>

            {/* Review Form */}
            {showReviewForm && (
              <View style={styles.reviewForm}>
                <Text style={styles.formLabel}>Your Rating</Text>
                <View style={styles.ratingSelector}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <TouchableOpacity
                      key={star}
                      onPress={() => setReviewRating(star)}
                    >
                      <Ionicons
                        name={star <= reviewRating ? "star" : "star-outline"}
                        size={32}
                        color="#FFB800"
                      />
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.formLabel}>Your Review</Text>
                <TextInput
                  style={styles.reviewInput}
                  placeholder="Share your experience with this product..."
                  value={reviewComment}
                  onChangeText={setReviewComment}
                  multiline
                  numberOfLines={4}
                />

                <View style={styles.formButtons}>
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => {
                      setShowReviewForm(false);
                      setReviewComment("");
                      setReviewRating(5);
                    }}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.submitButton}
                    onPress={handleSubmitReview}
                  >
                    <Text style={styles.submitButtonText}>Submit Review</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* Display Reviews */}
            {product.userReviews && product.userReviews.length > 0 ? (
              <View style={styles.reviewsList}>
                {product.userReviews.map((review) => (
                  <View key={review.id} style={styles.reviewCard}>
                    <View style={styles.reviewHeader}>
                      <View style={styles.reviewerInfo}>
                        <View style={styles.avatar}>
                          <Text style={styles.avatarText}>
                            {(review.userName || review.user || "U")
                              .charAt(0)
                              .toUpperCase()}
                          </Text>
                        </View>
                        <View>
                          <Text style={styles.reviewerName}>
                            {review.userName || review.user || "Anonymous"}
                          </Text>
                          <Text style={styles.reviewDate}>
                            {review.createdAt || review.created_at
                              ? new Date(
                                  review.createdAt || review.created_at,
                                ).toLocaleDateString()
                              : "Just now"}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.reviewStars}>
                        {[...Array(5)].map((_, i) => (
                          <Ionicons
                            key={i}
                            name={i < review.rating ? "star" : "star-outline"}
                            size={14}
                            color="#FFB800"
                          />
                        ))}
                      </View>
                    </View>
                    <Text style={styles.reviewComment}>
                      {review.comment || review.review}
                    </Text>
                    <View style={styles.reviewFooter}>
                      <TouchableOpacity style={styles.helpfulButton}>
                        <Ionicons
                          name="thumbs-up-outline"
                          size={16}
                          color="#666"
                        />
                        <Text style={styles.helpfulText}>
                          Helpful ({review.helpful || 0})
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.reviewsPlaceholder}>
                <Ionicons name="chatbubbles-outline" size={40} color="#ccc" />
                <Text style={styles.reviewsPlaceholderText}>
                  No reviews yet. Be the first to review!
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.addToCartButton,
            isOutOfStock && styles.disabledButton,
          ]}
          onPress={isComingSoon ? handlePreorder : handleAddToCart}
          disabled={isOutOfStock}
        >
          <Ionicons name="cart-outline" size={18} color="rgb(11, 119, 176)" />
          <Text style={styles.addToCartText}>
            {isComingSoon ? "Pre-order" : "Add to Cart"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.buyNowButton,
            (isOutOfStock || isComingSoon) && styles.disabledButton,
          ]}
          onPress={handleBuyNow}
          disabled={isOutOfStock || isComingSoon}
        >
          <Text style={styles.buyNowText}>
            {isComingSoon ? "Coming Soon" : "Buy Now"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
    </SwipeBackView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 10,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F5F7FA",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: "#111827",
    flex: 1,
    textAlign: "center",
    letterSpacing: -0.3,
  },
  headerSpacer: {
    width: 36,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    fontSize: 16,
    color: "#6B7280",
  },
  imageContainer: {
    padding: 16,
  },
  imageInner: {
    position: "relative",
    width: "100%",
    aspectRatio: 1,
    backgroundColor: "#F5F7FA",
    borderRadius: 16,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  wishlistButton: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "#fff",
    borderRadius: 20,
    width: 38,
    height: 38,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  name: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111827",
    letterSpacing: -0.4,
    lineHeight: 28,
    marginBottom: 10,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
    gap: 10,
  },
  stars: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  rating: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  reviewCount: {
    fontSize: 13,
    color: "#6B7280",
  },
  stockBadge: {
    backgroundColor: "rgb(11, 119, 176)",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    marginLeft: "auto",
  },
  stockText: {
    fontSize: 11,
    color: "#fff",
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 20,
    gap: 8,
  },
  price: {
    fontSize: 30,
    fontWeight: "800",
    color: "#111827",
    letterSpacing: -0.5,
  },
  originalPrice: {
    fontSize: 17,
    color: "#9CA3AF",
    textDecorationLine: "line-through",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
    letterSpacing: -0.2,
    marginBottom: 10,
  },
  description: {
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 22,
  },
  divider: {
    height: 1,
    backgroundColor: "#F3F4F6",
    marginVertical: 4,
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  qtyBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgb(29, 178, 192)",
    justifyContent: "center",
    alignItems: "center",
  },
  disabledButton: {
    opacity: 0.4,
  },
  disabledSection: {
    opacity: 0.5,
  },
  qtyValue: {
    fontSize: 17,
    fontWeight: "600",
    color: "#111827",
    minWidth: 36,
    textAlign: "center",
  },
  reviewsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  writeReviewButton: {
    fontSize: 13,
    fontWeight: "600",
    color: "rgb(11, 119, 176)",
  },
  reviewForm: {
    backgroundColor: "#F5F7FA",
    padding: 16,
    borderRadius: 14,
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 8,
  },
  ratingSelector: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 16,
  },
  reviewInput: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: "#111827",
    minHeight: 100,
    textAlignVertical: "top",
    marginBottom: 12,
  },
  formButtons: {
    flexDirection: "row",
    gap: 10,
  },
  cancelButton: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6B7280",
  },
  submitButton: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "rgb(29, 178, 192)",
    alignItems: "center",
  },
  submitButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
  },
  reviewsList: {
    gap: 12,
  },
  reviewCard: {
    backgroundColor: "#F5F7FA",
    padding: 16,
    borderRadius: 14,
  },
  reviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  reviewerInfo: {
    flexDirection: "row",
    gap: 10,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgb(29, 178, 192)",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#fff",
  },
  reviewerName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  reviewDate: {
    fontSize: 11,
    color: "#9CA3AF",
    marginTop: 2,
  },
  reviewStars: {
    flexDirection: "row",
    gap: 2,
  },
  reviewComment: {
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 20,
    marginBottom: 10,
  },
  reviewFooter: {
    flexDirection: "row",
  },
  helpfulButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  helpfulText: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  reviewsPlaceholder: {
    alignItems: "center",
    padding: 28,
  },
  reviewsPlaceholderText: {
    fontSize: 14,
    color: "#9CA3AF",
    marginTop: 8,
    textAlign: "center",
  },
  footer: {
    flexDirection: "row",
    padding: 16,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    backgroundColor: "#fff",
  },
  addToCartButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: "rgb(11, 119, 176)",
    padding: 14,
    borderRadius: 12,
    gap: 6,
  },
  addToCartText: {
    fontSize: 14,
    fontWeight: "600",
    color: "rgb(11, 119, 176)",
  },
  buyNowButton: {
    flex: 1,
    backgroundColor: "rgb(11, 119, 176)",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  buyNowText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
  },
});
