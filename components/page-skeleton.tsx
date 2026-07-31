import { memo } from "react";
import { StyleSheet, View } from "react-native";
import { Skeleton } from "./skeleton";

export const PageSkeleton = memo(function PageSkeleton() {
  return (
    <View style={styles.container}>
      <Skeleton width="40%" height={18} borderRadius={4} />
      <Skeleton width="100%" height={160} borderRadius={12} style={{ marginTop: 16 }} />
      <View style={styles.row}>
        <Skeleton width="48%" height={200} borderRadius={12} />
        <Skeleton width="48%" height={200} borderRadius={12} />
      </View>
      <View style={styles.row}>
        <Skeleton width="48%" height={200} borderRadius={12} />
        <Skeleton width="48%" height={200} borderRadius={12} />
      </View>
    </View>
  );
});

export const ProductDetailSkeleton = memo(function ProductDetailSkeleton() {
  return (
    <View style={styles.container}>
      <Skeleton width="100%" height={280} borderRadius={12} />
      <View style={{ marginTop: 16, gap: 10 }}>
        <Skeleton width="75%" height={22} borderRadius={4} />
        <Skeleton width="50%" height={28} borderRadius={4} />
        <Skeleton width="35%" height={16} borderRadius={4} />
      </View>
      <View style={styles.divider} />
      <Skeleton width="100%" height={80} borderRadius={8} />
      <View style={styles.divider} />
      <Skeleton width="60%" height={16} borderRadius={4} />
      <View style={styles.row}>
        <Skeleton width="48%" height={120} borderRadius={8} />
        <Skeleton width="48%" height={120} borderRadius={8} />
      </View>
      <View style={styles.divider} />
      <Skeleton width="100%" height={48} borderRadius={10} />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fff",
  },
  row: {
    flexDirection: "row",
    gap: 12,
    marginTop: 12,
  },
  divider: {
    height: 1,
    backgroundColor: "#F5F7FA",
    marginVertical: 16,
  },
});
