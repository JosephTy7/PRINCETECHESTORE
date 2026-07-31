import { ProductCard } from "@/components/product-card";
import { Product } from "@/store/slices/productsSlice";
import { ScrollView, StyleSheet, Text, View } from "react-native";

interface SimilarProductsProps {
  currentProduct: Product;
  allProducts: Product[];
}

export function SimilarProductsSection({
  currentProduct,
  allProducts,
}: SimilarProductsProps) {
  // Find products with the same category, excluding current product
  const similarProducts = allProducts
    .filter(
      (p) =>
        p.category === currentProduct.category && p.id !== currentProduct.id,
    )
    .slice(0, 6); // Show max 6 similar products

  if (similarProducts.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.titleContainer}>
        <Text style={styles.title}>Similar Products</Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {similarProducts.map((product) => (
          <View key={product.id} style={styles.productWrapper}>
            <ProductCard product={product} />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  titleContainer: {
    marginHorizontal: 16,
    marginBottom: 12,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
    letterSpacing: -0.2,
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 12,
    paddingRight: 32,
  },
  productWrapper: {
    width: 160,
  },
});
