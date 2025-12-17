"use client"

import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { addToCart as addToCartThunk, fetchCart } from "@/store/slices/cartSlice"
import { fetchProductById } from "@/store/slices/productsSlice"
import { addToWishlist, removeFromWishlist } from "@/store/slices/wishlistSlice"
import { Ionicons } from "@expo/vector-icons"
import { router, useLocalSearchParams } from "expo-router"
import { useEffect, useState } from "react"
import {
    Alert,
    Dimensions,
    Image,
    Linking,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native"

const { width } = Dimensions.get("window")

export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams()
  const dispatch = useAppDispatch()
  const productId = typeof id === 'string' ? parseInt(id, 10) : Number(id)
  const selectedProduct = useAppSelector((s) => s.products.selectedProduct)
  const loading = useAppSelector((s) => s.products.loading)
  const productError = useAppSelector((s) => s.products.error)
  const cart = useAppSelector((s) => s.cart.cart)
  const wishlist = useAppSelector((s) => s.wishlist.items)
  const user = useAppSelector((s) => s.auth.user)

  const [quantity, setQuantity] = useState(1)
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState("")

  useEffect(() => {
    if (productId) {
      dispatch(fetchProductById(productId))
        .unwrap()
        .catch((err: any) => console.warn('[ProductDetails] fetchProductById error', err))

      // fetch cart for add-to-cart operations
      dispatch(fetchCart()).catch((err: any) => console.warn('[ProductDetails] fetchCart error', err))
    }
  }, [dispatch, productId])

  const product = selectedProduct

  if (loading) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Loading product...</Text>
      </View>
    )
  }

  if (!product) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Product not found</Text>
      </View>
    )
  }

  const inWishlist = wishlist.includes(product.id)

  const handleAddToCart = async () => {
    if (!cart) {
      Alert.alert('Error', 'No cart available')
      return
    }

    try {
      await dispatch(addToCartThunk({ cartId: cart.id, product: product.id, quantity, unitPrice: product.price })).unwrap()
      Alert.alert('Success', `${product.name} added to cart!`, [
        { text: 'Continue Shopping', onPress: () => router.back() },
        { text: 'View Cart', onPress: () => router.push('/cart') },
      ])
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Failed to add to cart')
    }
  }

  const handleBuyNow = async () => {
    await handleAddToCart()
    router.push('/cart')
  }

  const handleWishlistToggle = () => {
    if (inWishlist) {
      dispatch(removeFromWishlist(product.id))
    } else {
      dispatch(addToWishlist(product.id))
    }
  }

  const handleContactSeller = () => {
    const message = `Hi, I'm interested in ${product.name}`
    const whatsappUrl = `whatsapp://send?text=${encodeURIComponent(message)}`
    Linking.openURL(whatsappUrl).catch(() => {
      Alert.alert('Error', 'WhatsApp is not installed on your device')
    })
  }

  const handleSubmitReview = () => {
    if (!user) {
      Alert.alert('Login Required', 'Please login to submit a review', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Login', onPress: () => router.push('/(auth)/login') },
      ])
      return
    }

    if (!reviewComment.trim()) {
      Alert.alert('Error', 'Please write a review comment')
      return
    }

    Alert.alert('Success', 'Your review has been submitted!')
    setShowReviewForm(false)
    setReviewComment('')
    setReviewRating(5)
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 140 }}>
        {/* Product Image */}
        <View style={styles.imageContainer}>
          <Image source={typeof product.image === "string" ? { uri: product.image } : product.image} style={styles.image} />
          <TouchableOpacity style={styles.wishlistButton} onPress={handleWishlistToggle}>
            <Ionicons name={inWishlist ? "heart" : "heart-outline"} size={24} color={inWishlist ? "#ff0000" : "#000"} />
          </TouchableOpacity>
          {/* {product.originalPrice && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>
                {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
              </Text>
            </View>
          )} */}
        </View>

        <View style={styles.content}>
          {/* Product Info */}
          <Text style={styles.name}>{product.name}</Text>

          <View style={styles.ratingContainer}>
            <View style={styles.stars}>
              <Ionicons name="star" size={16} color="#FFB800" />
              <Text style={styles.rating}>{product.rating ?? 0}</Text>
            </View>
            <Text style={styles.reviews}>({product.total_reviews ?? product.reviews ?? 0} reviews)</Text>
            <View style={styles.stockBadge}>
              <Text style={styles.stockText}>{(product.stock > 0 || product.stock === 0) ? (product.stock > 0 ? 'In Stock' : 'Out of stock') : 'Availability unknown'}</Text>
            </View>
          </View>

          <View style={styles.priceContainer}>
            <Text style={styles.price}>K{product.price}</Text>
            {product.originalPrice && <Text style={styles.originalPrice}>K{product.originalPrice}</Text>}
          </View>

          {/* Seller Info */}
          <View style={styles.sellerCard}>
            <View style={styles.sellerHeader}>
              <Text style={styles.sellerLabel}>Sold by</Text>
              {product.seller?.verified && (
                <View style={styles.verifiedBadge}>
                  <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                  <Text style={styles.verifiedText}>Verified</Text>
                </View>
              )}
            </View>
            <Text style={styles.sellerName}>{product.seller?.name ?? 'Seller'}</Text>
            <View style={styles.sellerRating}>
              <Ionicons name="star" size={14} color="#FFB800" />
              <Text style={styles.sellerRatingText}>{product.seller?.rating ?? 'N/A'} seller rating</Text>
            </View>
            <TouchableOpacity style={styles.whatsappButton} onPress={handleContactSeller}>
              <Ionicons name="logo-whatsapp" size={20} color="#25D366" />
              <Text style={styles.whatsappText}>Ask Seller</Text>
            </TouchableOpacity>
          </View>

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>{product.description}</Text>
          </View>

          {/* Quantity Selector */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quantity</Text>
            <View style={styles.quantityContainer}>
              <TouchableOpacity style={styles.quantityButton} onPress={() => setQuantity(Math.max(1, quantity - 1))}>
                <Ionicons name="remove" size={20} color="#000" />
              </TouchableOpacity>
              <Text style={styles.quantity}>{quantity}</Text>
              <TouchableOpacity style={styles.quantityButton} onPress={() => setQuantity(quantity + 1)}>
                <Ionicons name="add" size={20} color="#000" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.reviewsHeader}>
              <Text style={styles.sectionTitle}>Customer Reviews</Text>
              <TouchableOpacity onPress={() => setShowReviewForm(!showReviewForm)}>
                <Text style={styles.writeReviewButton}>Write Review</Text>
              </TouchableOpacity>
            </View>

            {/* Review Form */}
            {showReviewForm && (
              <View style={styles.reviewForm}>
                <Text style={styles.formLabel}>Your Rating</Text>
                <View style={styles.ratingSelector}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <TouchableOpacity key={star} onPress={() => setReviewRating(star)}>
                      <Ionicons name={star <= reviewRating ? "star" : "star-outline"} size={32} color="#FFB800" />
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
                      setShowReviewForm(false)
                      setReviewComment("")
                      setReviewRating(5)
                    }}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.submitButton} onPress={handleSubmitReview}>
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
                          <Text style={styles.avatarText}>{review.userName.charAt(0)}</Text>
                        </View>
                        <View>
                          <Text style={styles.reviewerName}>{review.userName}</Text>
                          <Text style={styles.reviewDate}>{review.createdAt}</Text>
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
                    <Text style={styles.reviewComment}>{review.comment}</Text>
                    <View style={styles.reviewFooter}>
                      <TouchableOpacity style={styles.helpfulButton}>
                        <Ionicons name="thumbs-up-outline" size={16} color="#666" />
                        <Text style={styles.helpfulText}>Helpful ({review.helpful})</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.reviewsPlaceholder}>
                <Ionicons name="chatbubbles-outline" size={40} color="#ccc" />
                <Text style={styles.reviewsPlaceholderText}>No reviews yet. Be the first to review!</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.addToCartButton} onPress={handleAddToCart}>
          <Ionicons name="cart-outline" size={20} color="#000" />
          <Text style={styles.addToCartText}>Add to Cart</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.buyNowButton} onPress={handleBuyNow}>
          <Text style={styles.buyNowText}>Buy Now</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    fontSize: 16,
    color: "#666",
  },
  imageContainer: {
    position: "relative",
    width: width,
    height: width,
    backgroundColor: "#f5f5f5",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  wishlistButton: {
    position: "absolute",
    top: 16,
    right: 16,
    backgroundColor: "#fff",
    borderRadius: 24,
    width: 48,
    height: 48,
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  discountBadge: {
    position: "absolute",
    top: 16,
    left: 16,
    backgroundColor: "#ff0000",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  discountText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  content: {
    padding: 16,
  },
  name: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 8,
  },
  stars: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  rating: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
  },
  reviews: {
    fontSize: 14,
    color: "#666",
  },
  stockBadge: {
    backgroundColor: "#E8F5E9",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  stockText: {
    fontSize: 12,
    color: "#4CAF50",
    fontWeight: "600",
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    gap: 8,
  },
  price: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#000",
  },
  originalPrice: {
    fontSize: 18,
    color: "#999",
    textDecorationLine: "line-through",
  },
  sellerCard: {
    backgroundColor: "#f8f8f8",
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  sellerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  sellerLabel: {
    fontSize: 12,
    color: "#666",
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  verifiedText: {
    fontSize: 12,
    color: "#4CAF50",
    fontWeight: "600",
  },
  sellerName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 4,
  },
  sellerRating: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 12,
  },
  sellerRatingText: {
    fontSize: 12,
    color: "#666",
  },
  whatsappButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  whatsappText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#25D366",
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  quantityButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
    alignItems: "center",
  },
  quantity: {
    fontSize: 18,
    fontWeight: "600",
    color: "#000",
    minWidth: 40,
    textAlign: "center",
  },
  reviewsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  writeReviewButton: {
    fontSize: 14,
    fontWeight: "600",
    color: "#007AFF",
  },
  reviewForm: {
    backgroundColor: "#f8f8f8",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
    marginBottom: 8,
  },
  ratingSelector: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  reviewInput: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: "#000",
    minHeight: 100,
    textAlignVertical: "top",
    marginBottom: 12,
  },
  formButtons: {
    flexDirection: "row",
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    alignItems: "center",
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
  submitButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#000",
    alignItems: "center",
  },
  submitButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
  },
  reviewsList: {
    gap: 16,
  },
  reviewCard: {
    backgroundColor: "#f8f8f8",
    padding: 16,
    borderRadius: 12,
  },
  reviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  reviewerInfo: {
    flexDirection: "row",
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },
  reviewerName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
  },
  reviewDate: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  reviewStars: {
    flexDirection: "row",
    gap: 2,
  },
  reviewComment: {
    fontSize: 14,
    color: "#333",
    lineHeight: 20,
    marginBottom: 12,
  },
  reviewFooter: {
    flexDirection: "row",
  },
  helpfulButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  helpfulText: {
    fontSize: 12,
    color: "#666",
  },
  reviewsPlaceholder: {
    alignItems: "center",
    padding: 32,
  },
  reviewsPlaceholderText: {
    fontSize: 14,
    color: "#999",
    marginTop: 8,
    textAlign: "center",
  },
  footer: {
    flexDirection: "row",
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    backgroundColor: "#fff",
  },
  addToCartButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#000",
    padding: 16,
    borderRadius: 8,
    gap: 8,
  },
  addToCartText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
  },
  buyNowButton: {
    flex: 1,
    backgroundColor: "#000",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  buyNowText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
  },
})
