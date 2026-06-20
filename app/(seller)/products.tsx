"use client";

import { useMarketplace } from "@/contexts/marketplace-context";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchSellerProducts,
  createSellerProduct,
  updateSellerProduct,
  deleteSellerProduct,
} from "@/store/slices/marketplaceSlice";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Dimensions,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

const CATEGORIES = [
  "Laptops",
  "Desktops",
  "Components",
  "Accessories",
  "Monitors",
  "Tablets",
  "Phones",
  "Networking",
  "Software",
  "Printers",
];

const STATUS_OPTIONS = [
  { label: "Active", value: "active" as const },
  { label: "Inactive", value: "inactive" as const },
  { label: "Archived", value: "archived" as const },
];

export default function SellerProductsScreen() {
  const { currentSeller } = useMarketplace();
  const dispatch = useAppDispatch();
  const { sellerProducts } = useAppSelector((s) => s.marketplace);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);

  // Form state
  const [formName, setFormName] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formCategory, setFormCategory] = useState("");
  const [formPrice, setFormPrice] = useState("");
  const [formQuantity, setFormQuantity] = useState("");
  const [formSku, setFormSku] = useState("");
  const [formBrand, setFormBrand] = useState("");
  const [formStatus, setFormStatus] = useState<"active" | "inactive" | "archived">("active");

  useEffect(() => {
    if (currentSeller?.id) {
      dispatch(fetchSellerProducts(currentSeller.id));
    }
  }, [currentSeller?.id, dispatch]);

  const filteredProducts = sellerProducts.filter((p) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  const resetForm = () => {
    setFormName("");
    setFormDescription("");
    setFormCategory("");
    setFormPrice("");
    setFormQuantity("");
    setFormSku("");
    setFormBrand("");
    setFormStatus("active");
    setEditingProduct(null);
  };

  const openEditForm = (product: any) => {
    setEditingProduct(product);
    setFormName(product.name);
    setFormDescription(product.description);
    setFormCategory(product.category);
    setFormPrice(product.price.toString());
    setFormQuantity(product.quantity.toString());
    setFormSku(product.sku);
    setFormBrand(product.brand);
    setFormStatus(product.status);
    setShowAddModal(true);
  };

  const handleSave = async () => {
    if (!formName || !formPrice || !formQuantity) {
      Alert.alert("Error", "Please fill in required fields");
      return;
    }

    const productData = {
      name: formName,
      description: formDescription,
      category: formCategory,
      price: parseFloat(formPrice),
      quantity: parseInt(formQuantity),
      sku: formSku,
      brand: formBrand,
      status: formStatus,
      images: ["https://via.placeholder.com/600x600"],
      sellerId: currentSeller?.id || "",
      sellerName: currentSeller?.businessName || "",
    };

    try {
      if (editingProduct) {
        await dispatch(
          updateSellerProduct({ id: editingProduct.id, data: productData })
        ).unwrap();
      } else {
        await dispatch(createSellerProduct(productData)).unwrap();
      }
      setShowAddModal(false);
      resetForm();
      Alert.alert("Success", editingProduct ? "Product updated" : "Product created");
    } catch (err: any) {
      Alert.alert("Error", err || "Failed to save product");
    }
  };

  const handleDelete = (productId: string, productName: string) => {
    Alert.alert(
      "Delete Product",
      `Are you sure you want to delete "${productName}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await dispatch(deleteSellerProduct(productId)).unwrap();
              Alert.alert("Success", "Product deleted");
            } catch (err) {
              Alert.alert("Error", "Failed to delete product");
            }
          },
        },
      ]
    );
  };

  const getStockBadge = (status: string) => {
    switch (status) {
      case "in_stock":
        return { label: "In Stock", color: "#10B981", bg: "#D1FAE5" };
      case "low_stock":
        return { label: "Low Stock", color: "#D97706", bg: "#FEF3C7" };
      case "out_of_stock":
        return { label: "Out of Stock", color: "#EF4444", bg: "#FCE4EC" };
      default:
        return { label: status, color: "#6B7280", bg: "#F3F4F6" };
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#1a1a1a" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Products</Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            resetForm();
            setShowAddModal(true);
          }}
        >
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={styles.addButtonText}>Add</Text>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#9CA3AF" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search products..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#9CA3AF"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery("")}>
            <Ionicons name="close-circle" size={20} color="#9CA3AF" />
          </TouchableOpacity>
        )}
      </View>

      {/* Products List */}
      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="cube-outline" size={64} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>No products yet</Text>
            <Text style={styles.emptySubtitle}>
              Add your first product to start selling
            </Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={() => {
                resetForm();
                setShowAddModal(true);
              }}
            >
              <Text style={styles.emptyButtonText}>Add Product</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => {
          const badge = getStockBadge(item.stockStatus);
          return (
            <View style={styles.productCard}>
              <View style={styles.productImage}>
                <Ionicons name="image" size={32} color="#D1D5DB" />
              </View>
              <View style={styles.productInfo}>
                <Text style={styles.productName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.productSku}>SKU: {item.sku}</Text>
                <View style={styles.productMeta}>
                  <Text style={styles.productPrice}>
                    ZMW {item.price.toLocaleString()}
                  </Text>
                  <View
                    style={[
                      styles.stockBadge,
                      { backgroundColor: badge.bg },
                    ]}
                  >
                    <Text style={[styles.stockText, { color: badge.color }]}>
                      {badge.label}
                    </Text>
                  </View>
                </View>
                <Text style={styles.productQty}>Qty: {item.quantity}</Text>
              </View>
              <View style={styles.productActions}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => openEditForm(item)}
                >
                  <Ionicons name="create-outline" size={20} color="#4F46E5" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleDelete(item.id, item.name)}
                >
                  <Ionicons name="trash-outline" size={20} color="#EF4444" />
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />

      {/* Add/Edit Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => {
          setShowAddModal(false);
          resetForm();
        }}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => {
                setShowAddModal(false);
                resetForm();
              }}
            >
              <Text style={styles.modalCancel}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              {editingProduct ? "Edit Product" : "Add Product"}
            </Text>
            <TouchableOpacity onPress={handleSave}>
              <Text style={styles.modalSave}>Save</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.modalContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Product Name *</Text>
              <TextInput
                style={styles.formInput}
                value={formName}
                onChangeText={setFormName}
                placeholder="Enter product name"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Description</Text>
              <TextInput
                style={[styles.formInput, styles.formTextarea]}
                value={formDescription}
                onChangeText={setFormDescription}
                placeholder="Enter product description"
                multiline
                numberOfLines={4}
              />
            </View>

            <View style={styles.formRow}>
              <View style={[styles.formGroup, { flex: 1 }]}>
                <Text style={styles.formLabel}>Category</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.categoryScroll}
                >
                  {CATEGORIES.map((cat) => (
                    <TouchableOpacity
                      key={cat}
                      style={[
                        styles.categoryChip,
                        formCategory === cat && styles.categoryChipActive,
                      ]}
                      onPress={() => setFormCategory(cat)}
                    >
                      <Text
                        style={[
                          styles.categoryChipText,
                          formCategory === cat && styles.categoryChipTextActive,
                        ]}
                      >
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </View>

            <View style={styles.formRow}>
              <View style={[styles.formGroup, { flex: 1 }]}>
                <Text style={styles.formLabel}>Price (ZMW) *</Text>
                <TextInput
                  style={styles.formInput}
                  value={formPrice}
                  onChangeText={setFormPrice}
                  placeholder="0.00"
                  keyboardType="decimal-pad"
                />
              </View>
              <View style={[styles.formGroup, { flex: 1 }]}>
                <Text style={styles.formLabel}>Quantity *</Text>
                <TextInput
                  style={styles.formInput}
                  value={formQuantity}
                  onChangeText={setFormQuantity}
                  placeholder="0"
                  keyboardType="number-pad"
                />
              </View>
            </View>

            <View style={styles.formRow}>
              <View style={[styles.formGroup, { flex: 1 }]}>
                <Text style={styles.formLabel}>SKU</Text>
                <TextInput
                  style={styles.formInput}
                  value={formSku}
                  onChangeText={setFormSku}
                  placeholder="e.g. PROD-001"
                />
              </View>
              <View style={[styles.formGroup, { flex: 1 }]}>
                <Text style={styles.formLabel}>Brand</Text>
                <TextInput
                  style={styles.formInput}
                  value={formBrand}
                  onChangeText={setFormBrand}
                  placeholder="e.g. HP, Dell"
                />
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Status</Text>
              <View style={styles.statusRow}>
                {STATUS_OPTIONS.map((opt) => (
                  <TouchableOpacity
                    key={opt.value}
                    style={[
                      styles.statusChip,
                      formStatus === opt.value && styles.statusChipActive,
                    ]}
                    onPress={() => setFormStatus(opt.value)}
                  >
                    <Text
                      style={[
                        styles.statusChipText,
                        formStatus === opt.value && styles.statusChipTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Image Upload Placeholder */}
            <View style={styles.imageUploadSection}>
              <Text style={styles.formLabel}>Product Images</Text>
              <View style={styles.imageUploadBox}>
                <Ionicons name="cloud-upload-outline" size={40} color="#9CA3AF" />
                <Text style={styles.imageUploadText}>
                  Tap to upload images
                </Text>
                <Text style={styles.imageUploadHint}>
                  Supports: JPG, PNG, WebP
                </Text>
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1a1a1a",
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#4F46E5",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    margin: 16,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 15,
    color: "#1a1a1a",
  },
  listContent: {
    padding: 16,
    paddingTop: 0,
  },
  productCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    gap: 12,
  },
  productImage: {
    width: 72,
    height: 72,
    borderRadius: 8,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  productInfo: {
    flex: 1,
    gap: 4,
  },
  productName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  productSku: {
    fontSize: 11,
    color: "#9CA3AF",
  },
  productMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: "700",
    color: "#4F46E5",
  },
  stockBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  stockText: {
    fontSize: 11,
    fontWeight: "600",
  },
  productQty: {
    fontSize: 12,
    color: "#6B7280",
  },
  productActions: {
    justifyContent: "center",
    gap: 8,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 48,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#374151",
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#9CA3AF",
    textAlign: "center",
  },
  emptyButton: {
    backgroundColor: "#4F46E5",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  emptyButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  // Modal
  modalContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  modalCancel: {
    fontSize: 16,
    color: "#6B7280",
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  modalSave: {
    fontSize: 16,
    fontWeight: "600",
    color: "#4F46E5",
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  formGroup: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 6,
  },
  formInput: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: "#1a1a1a",
    backgroundColor: "#fff",
  },
  formTextarea: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  formRow: {
    flexDirection: "row",
    gap: 12,
  },
  categoryScroll: {
    flexDirection: "row",
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    marginRight: 8,
  },
  categoryChipActive: {
    backgroundColor: "#EEF2FF",
  },
  categoryChipText: {
    fontSize: 13,
    color: "#6B7280",
  },
  categoryChipTextActive: {
    color: "#4F46E5",
    fontWeight: "600",
  },
  statusRow: {
    flexDirection: "row",
    gap: 8,
  },
  statusChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    alignItems: "center",
  },
  statusChipActive: {
    borderColor: "#4F46E5",
    backgroundColor: "#EEF2FF",
  },
  statusChipText: {
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "500",
  },
  statusChipTextActive: {
    color: "#4F46E5",
    fontWeight: "600",
  },
  imageUploadSection: {
    marginBottom: 32,
  },
  imageUploadBox: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#D1D5DB",
    borderRadius: 12,
    padding: 32,
    alignItems: "center",
    gap: 8,
  },
  imageUploadText: {
    fontSize: 15,
    color: "#6B7280",
    fontWeight: "500",
  },
  imageUploadHint: {
    fontSize: 12,
    color: "#9CA3AF",
  },
});