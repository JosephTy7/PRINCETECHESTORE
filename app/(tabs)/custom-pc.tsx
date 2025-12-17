"use client"
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native"
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context"
import { Ionicons } from "@expo/vector-icons"
import { useState } from "react"
import { router } from "expo-router"
import { PC_COMPONENTS, PC_COMPONENT_CATEGORIES } from "@/data/pc-components"
import { useCart } from "@/contexts/cart-context"
import { SharedHeader } from "@/components/shared-header"

type ComponentType = keyof typeof PC_COMPONENTS

interface SelectedComponent {
  type: ComponentType
  component: (typeof PC_COMPONENTS)[ComponentType][0]
}

export default function CustomPCBuilder() {
  const [selectedComponents, setSelectedComponents] = useState<
    Record<ComponentType, (typeof PC_COMPONENTS)[ComponentType][0] | null>
  >({
    CPU: null,
    RAM: null,
    Storage: null,
    GPU: null,
    PSU: null,
    Motherboard: null,
  })
  const [expandedCategory, setExpandedCategory] = useState<ComponentType | null>(null)
  const { addToCart } = useCart()
  const insets = useSafeAreaInsets()

  const handleSelectComponent = (category: ComponentType, component: any) => {
    setSelectedComponents((prev) => ({
      ...prev,
      [category]: prev[category]?.id === component.id ? null : component,
    }))
  }

  const calculateTotalPrice = () => {
    return Object.values(selectedComponents).reduce((total, component) => {
      return total + (component?.price || 0)
    }, 0)
  }

  const handleAddToCart = () => {
    const selectedItems = Object.values(selectedComponents).filter((item) => item !== null)
    if (selectedItems.length === 0) {
      alert("Please select at least one component")
      return
    }

    const customPC = {
      id: `custom-pc-${Date.now()}`,
      name: "Custom Built PC",
      price: calculateTotalPrice(),
      image: require("@/assets/images/1.jpg"),
      rating: 4.8,
      reviews: 0,
      category: "Computers",
      description: `Custom PC with: ${selectedItems.map((c) => c.name).join(", ")}`,
      inStock: true,
      seller: { name: "Custom Build", rating: 5, verified: true },
    }

    addToCart(customPC, 1)
    alert("Custom PC added to cart!")
    router.push("/")
  }

  const isAllComponentsSelected = Object.values(selectedComponents).every((component) => component !== null)

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
      <SharedHeader title="Build Your PC" showSearch={false} />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.introSection}>
          <Ionicons name="build" size={40} color="#FF6B6B" />
          <Text style={styles.introTitle}>Custom PC Builder</Text>
          <Text style={styles.introSubtitle}>Select components to build your perfect PC</Text>
        </View>

        {/* Component Selection */}
        <View style={styles.componentsSection}>
          {PC_COMPONENT_CATEGORIES.map((category) => (
            <View key={category} style={styles.categoryContainer}>
              <TouchableOpacity
                style={[styles.categoryHeader, selectedComponents[category] && styles.categoryHeaderSelected]}
                onPress={() => setExpandedCategory(expandedCategory === category ? null : category)}
              >
                <View style={styles.categoryHeaderLeft}>
                  <Ionicons name={getCategoryIcon(category)} size={24} color="#FF6B6B" />
                  <View>
                    <Text style={styles.categoryName}>{category}</Text>
                    {selectedComponents[category] && (
                      <Text style={styles.selectedComponentName}>{selectedComponents[category]!.name}</Text>
                    )}
                  </View>
                </View>
                <View style={styles.categoryHeaderRight}>
                  {selectedComponents[category] && (
                    <Text style={styles.componentPrice}>K{selectedComponents[category]!.price.toLocaleString()}</Text>
                  )}
                  <Ionicons
                    name={expandedCategory === category ? "chevron-up" : "chevron-down"}
                    size={24}
                    color="#666"
                  />
                </View>
              </TouchableOpacity>

              {expandedCategory === category && (
                <View style={styles.componentsList}>
                  {PC_COMPONENTS[category].map((component) => (
                    <TouchableOpacity
                      key={component.id}
                      style={[
                        styles.componentItem,
                        selectedComponents[category]?.id === component.id && styles.componentItemSelected,
                      ]}
                      onPress={() => handleSelectComponent(category, component)}
                    >
                      <View style={styles.componentItemLeft}>
                        <View
                          style={[
                            styles.checkbox,
                            selectedComponents[category]?.id === component.id && styles.checkboxChecked,
                          ]}
                        >
                          {selectedComponents[category]?.id === component.id && (
                            <Ionicons name="checkmark" size={16} color="#fff" />
                          )}
                        </View>
                        <View>
                          <Text style={styles.componentItemName}>{component.name}</Text>
                          <Text style={styles.componentBrand}>{component.brand}</Text>
                        </View>
                      </View>
                      <Text style={styles.componentItemPrice}>K{component.price.toLocaleString()}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          ))}
        </View>

        {/* Price Summary */}
        <View style={styles.priceSection}>
          <View style={styles.priceSummary}>
            <Text style={styles.priceLabel}>Total PC Price:</Text>
            <Text style={styles.priceValue}>K{calculateTotalPrice().toLocaleString()}</Text>
          </View>
          <Text style={styles.componentCount}>
            {Object.values(selectedComponents).filter((c) => c !== null).length}/6 components selected
          </Text>
        </View>

        {/* Add to Cart Button */}
        <TouchableOpacity
          style={[styles.addToCartButton, !isAllComponentsSelected && styles.addToCartButtonDisabled]}
          onPress={handleAddToCart}
          disabled={Object.values(selectedComponents).filter((c) => c !== null).length === 0}
        >
          <Ionicons name="cart" size={24} color="#fff" />
          <Text style={styles.addToCartButtonText}>Add to Cart</Text>
        </TouchableOpacity>

        <View style={styles.spacer} />
      </ScrollView>
    </SafeAreaView>
  )
}

function getCategoryIcon(category: string): any {
  const icons: { [key: string]: string } = {
    CPU: "flash",
    RAM: "server",
    Storage: "folder",
    GPU: "image",
    PSU: "battery-charging",
    Motherboard: "hardware-chip",
  }
  return icons[category] || "cube"
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  content: {
    flex: 1,
    padding: 16,
  },
  introSection: {
    alignItems: "center",
    marginBottom: 24,
    paddingVertical: 16,
    backgroundColor: "#fff",
    borderRadius: 12,
  },
  introTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#000",
    marginTop: 12,
  },
  introSubtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  componentsSection: {
    gap: 12,
    marginBottom: 20,
  },
  categoryContainer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    overflow: "hidden",
  },
  categoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: "#f8f8f8",
  },
  categoryHeaderSelected: {
    backgroundColor: "#FFE5E5",
  },
  categoryHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  categoryHeaderRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000",
  },
  selectedComponentName: {
    fontSize: 12,
    color: "#FF6B6B",
    fontWeight: "600",
    marginTop: 2,
  },
  componentPrice: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#FF6B6B",
  },
  componentsList: {
    paddingVertical: 8,
  },
  componentItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  componentItemSelected: {
    backgroundColor: "#fff5f5",
  },
  componentItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#ddd",
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxChecked: {
    backgroundColor: "#FF6B6B",
    borderColor: "#FF6B6B",
  },
  componentItemName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
  },
  componentBrand: {
    fontSize: 12,
    color: "#999",
    marginTop: 2,
  },
  componentItemPrice: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#FF6B6B",
  },
  priceSection: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  priceSummary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  priceLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#666",
  },
  priceValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FF6B6B",
  },
  componentCount: {
    fontSize: 12,
    color: "#999",
    textAlign: "right",
  },
  addToCartButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FF6B6B",
    borderRadius: 12,
    paddingVertical: 16,
    gap: 8,
    marginBottom: 16,
  },
  addToCartButtonDisabled: {
    backgroundColor: "#ccc",
  },
  addToCartButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },
  spacer: {
    height: 20,
  },
})
