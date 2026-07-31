import { formatPrice } from "@/lib/utils";
import { ViewHistoryItem } from "@/store/slices/viewHistorySlice";
import { Image } from "expo-image";
import { router } from "expo-router";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

interface ViewHistorySectionProps {
  viewHistory: ViewHistoryItem[];
  onClearHistory: () => void;
}

export function ViewHistorySection({
  viewHistory,
  onClearHistory,
}: ViewHistorySectionProps) {
  if (viewHistory.length === 0) {
    return null;
  }

  const handleProductPress = (productId: number) => {
    router.push(`/product/${productId}`);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Recently Viewed</Text>
        <TouchableOpacity onPress={onClearHistory}>
          <Text style={styles.clearAll}>Clear</Text>
        </TouchableOpacity>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {viewHistory.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.historyCard}
            onPress={() => handleProductPress(item.id)}
            activeOpacity={0.7}
          >
            {item.image && (
              <Image
                source={{ uri: item.image }}
                style={styles.image}
                contentFit="cover"
                cachePolicy="memory-disk"
                recyclingKey={`view-history-${item.id}`}
              />
            )}
            <Text style={styles.productName} numberOfLines={2}>
              {item.name}
            </Text>
            <Text style={styles.price}>K{formatPrice(item.price)}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 12,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
    letterSpacing: -0.2,
  },
  clearAll: {
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "500",
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 12,
    paddingRight: 32,
  },
  historyCard: {
    width: 140,
    backgroundColor: "#f8f8f8",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  image: {
    width: "100%",
    height: 140,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    backgroundColor: "#f0f0f0",
  },
  productName: {
    fontSize: 13,
    fontWeight: "500",
    color: "#000",
    paddingHorizontal: 10,
    paddingTop: 8,
    height: 32,
  },
  price: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#000",
    paddingHorizontal: 10,
    paddingBottom: 10,
  },
});
