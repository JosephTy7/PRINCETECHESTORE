"use client";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
    approveApplication,
    fetchAllApplications,
    fetchAllSellers,
    fetchPendingApplications,
    rejectApplication,
    suspendSeller,
} from "@/store/slices/marketplaceSlice";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
    Alert,
    FlatList,
    Image,
    Linking,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function MerchantManagementScreen() {
  const dispatch = useAppDispatch();
  const { merchantApplications, pendingApplications, sellers } = useAppSelector(
    (s) => s.marketplace,
  );
  const [tab, setTab] = useState<"pending" | "all" | "sellers">("pending");
  const [expandedApplicationId, setExpandedApplicationId] = useState<
    string | null
  >(null);

  useEffect(() => {
    dispatch(fetchPendingApplications());
    dispatch(fetchAllApplications());
    dispatch(fetchAllSellers());
  }, [dispatch]);

  const handleApprove = (appId: string) => {
    Alert.alert("Approve Merchant", "Approve this merchant application?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Approve",
        onPress: async () => {
          try {
            await dispatch(approveApplication(appId)).unwrap();
            Alert.alert("Success", "Merchant approved");
          } catch {
            Alert.alert("Error", "Failed to approve");
          }
        },
      },
    ]);
  };

  const handleReject = (appId: string) => {
    Alert.alert("Reject Application", "Reject this merchant application?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Reject",
        style: "destructive",
        onPress: async () => {
          try {
            await dispatch(rejectApplication(appId)).unwrap();
            Alert.alert("Done", "Application rejected");
          } catch {
            Alert.alert("Error", "Failed to reject");
          }
        },
      },
    ]);
  };

  const handleSuspend = (sellerId: string) => {
    Alert.alert(
      "Suspend Seller",
      "Are you sure you want to suspend this seller?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Suspend",
          style: "destructive",
          onPress: async () => {
            try {
              await dispatch(suspendSeller(sellerId)).unwrap();
              Alert.alert("Done", "Seller suspended");
            } catch {
              Alert.alert("Error", "Failed to suspend");
            }
          },
        },
      ],
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return { bg: "#D1FAE5", text: "#10B981" };
      case "rejected":
        return { bg: "#FCE4EC", text: "#EF4444" };
      case "pending":
        return { bg: "#FEF3C7", text: "#D97706" };
      case "suspended":
        return { bg: "#FCE4EC", text: "#DC2626" };
      default:
        return { bg: "#F3F4F6", text: "#6B7280" };
    }
  };

  const toggleApplicationDetails = (appId: string) => {
    setExpandedApplicationId((current) => (current === appId ? null : appId));
  };

  const renderApplication = ({ item }: any) => {
    const colors = getStatusColor(item.status);
    const isExpanded = expandedApplicationId === item.id;

    return (
      <View style={styles.appCard}>
        <View style={styles.appHeader}>
          <View style={styles.appAvatar}>
            {item.storeLogo ? (
              <Image source={{ uri: item.storeLogo }} style={styles.appLogo} />
            ) : (
              <Ionicons name="person" size={24} color="#4F46E5" />
            )}
          </View>
          <View style={styles.appInfo}>
            <Text style={styles.appName}>{item.fullName}</Text>
            <Text style={styles.appBusiness}>{item.businessName}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: colors.bg }]}>
            <Text style={[styles.statusText, { color: colors.text }]}>
              {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
            </Text>
          </View>
        </View>

        <View style={styles.appDetails}>
          <View style={styles.detailRow}>
            <Ionicons name="mail" size={14} color="#6B7280" />
            <Text style={styles.detailText}>{item.email}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="call" size={14} color="#6B7280" />
            <Text style={styles.detailText}>{item.phoneNumber}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="location" size={14} color="#6B7280" />
            <Text style={styles.detailText} numberOfLines={1}>
              {item.businessAddress}
            </Text>
          </View>
          <Text style={styles.appDescription}>
            {item.businessDescription || "No business description provided."}
          </Text>
        </View>

        <View style={styles.cardFooter}>
          <TouchableOpacity
            style={styles.detailsToggle}
            onPress={() => toggleApplicationDetails(item.id)}
          >
            <Ionicons
              name={isExpanded ? "chevron-up" : "chevron-down"}
              size={16}
              color="#4F46E5"
            />
            <Text style={styles.detailsToggleText}>
              {isExpanded ? "Hide full details" : "View full details"}
            </Text>
          </TouchableOpacity>
        </View>

        {isExpanded && (
          <View style={styles.expandedDetails}>
            <View style={styles.detailSection}>
              <Text style={styles.detailLabel}>TPIN</Text>
              <Text style={styles.detailValue}>
                {item.tpin || "Not provided"}
              </Text>
            </View>
            <View style={styles.detailSection}>
              <Text style={styles.detailLabel}>Business Address</Text>
              <Text style={styles.detailValue}>
                {item.businessAddress || "Not provided"}
              </Text>
            </View>
            <View style={styles.detailSection}>
              <Text style={styles.detailLabel}>Business Description</Text>
              <Text style={styles.detailValue}>
                {item.businessDescription || "No description provided."}
              </Text>
            </View>
            <View style={styles.detailSection}>
              <Text style={styles.detailLabel}>Application Timeline</Text>
              <Text style={styles.detailValue}>
                Applied: {new Date(item.appliedAt).toLocaleString()}
              </Text>
              {item.reviewedAt ? (
                <Text style={styles.detailValue}>
                  Reviewed: {new Date(item.reviewedAt).toLocaleString()}
                </Text>
              ) : null}
            </View>

            <View style={styles.docRow}>
              {item.storeLogo ? (
                <View style={styles.imagePreviewBox}>
                  <Image
                    source={{ uri: item.storeLogo }}
                    style={styles.previewImage}
                  />
                  <Text style={styles.previewLabel}>Store logo</Text>
                </View>
              ) : null}
              {item.nrcDocument ? (
                <TouchableOpacity
                  style={styles.docButton}
                  onPress={() =>
                    Linking.openURL(item.nrcDocument).catch(() =>
                      Alert.alert("Error", "Unable to open document"),
                    )
                  }
                >
                  <Ionicons name="document-text" size={16} color="#4F46E5" />
                  <Text style={styles.docButtonText}>
                    View uploaded document
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
        )}

        {item.status === "pending" && (
          <View style={styles.appActions}>
            <TouchableOpacity
              style={styles.approveButton}
              onPress={() => handleApprove(item.id)}
            >
              <Ionicons name="checkmark" size={18} color="#fff" />
              <Text style={styles.actionButtonText}>Approve</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.rejectButton}
              onPress={() => handleReject(item.id)}
            >
              <Ionicons name="close" size={18} color="#EF4444" />
              <Text style={[styles.actionButtonText, { color: "#EF4444" }]}>
                Reject
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  const renderSeller = ({ item }: any) => {
    const colors = getStatusColor(item.status);
    return (
      <View style={styles.sellerCard}>
        <View style={styles.sellerHeader}>
          <View style={styles.sellerAvatar}>
            <Ionicons name="storefront" size={24} color="#10B981" />
          </View>
          <View style={styles.sellerInfo}>
            <Text style={styles.sellerName}>{item.businessName}</Text>
            <Text style={styles.sellerOwner}>{item.fullName}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: colors.bg }]}>
            <Text style={[styles.statusText, { color: colors.text }]}>
              {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
            </Text>
          </View>
        </View>

        <View style={styles.sellerStats}>
          <View style={styles.sellerStat}>
            <Text style={styles.statValue}>{item.totalProducts}</Text>
            <Text style={styles.statLabel}>Products</Text>
          </View>
          <View style={styles.sellerStat}>
            <Text style={styles.statValue}>{item.totalOrders}</Text>
            <Text style={styles.statLabel}>Orders</Text>
          </View>
          <View style={styles.sellerStat}>
            <Text style={styles.statValue}>
              ZMW {item.revenue.toLocaleString()}
            </Text>
            <Text style={styles.statLabel}>Revenue</Text>
          </View>
        </View>

        {item.status === "approved" && (
          <TouchableOpacity
            style={styles.suspendButton}
            onPress={() => handleSuspend(item.id)}
          >
            <Ionicons name="pause-circle" size={18} color="#DC2626" />
            <Text style={styles.suspendText}>Suspend Seller</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const data =
    tab === "pending"
      ? pendingApplications
      : tab === "all"
        ? merchantApplications
        : sellers;

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#1a1a1a" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Merchant Management</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {[
          {
            key: "pending",
            label: "Pending",
            count: pendingApplications.length,
          },
          {
            key: "all",
            label: "Applications",
            count: merchantApplications.length,
          },
          { key: "sellers", label: "Sellers", count: sellers.length },
        ].map((t) => (
          <TouchableOpacity
            key={t.key}
            style={[styles.tab, tab === t.key && styles.tabActive]}
            onPress={() => setTab(t.key as any)}
          >
            <Text
              style={[styles.tabText, tab === t.key && styles.tabTextActive]}
            >
              {t.label} ({t.count})
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={data}
        keyExtractor={(item: any) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons
              name={tab === "pending" ? "checkmark-done" : "storefront-outline"}
              size={64}
              color="#D1D5DB"
            />
            <Text style={styles.emptyTitle}>
              {tab === "pending"
                ? "No pending applications"
                : tab === "all"
                  ? "No applications"
                  : "No sellers"}
            </Text>
          </View>
        }
        renderItem={tab === "sellers" ? renderSeller : renderApplication}
      />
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
  tabRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    gap: 8,
  },
  tab: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
  },
  tabActive: {
    backgroundColor: "#EEF2FF",
  },
  tabText: {
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "500",
  },
  tabTextActive: {
    color: "#4F46E5",
    fontWeight: "600",
  },
  listContent: {
    padding: 16,
  },
  // Application Card
  appCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    gap: 12,
  },
  appHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  appAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  appLogo: {
    width: 44,
    height: 44,
    borderRadius: 8,
  },
  appInfo: {
    flex: 1,
  },
  appName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  appBusiness: {
    fontSize: 12,
    color: "#6B7280",
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "600",
  },
  appDetails: {
    gap: 6,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  detailText: {
    fontSize: 13,
    color: "#6B7280",
  },
  appDescription: {
    fontSize: 13,
    color: "#374151",
    marginTop: 4,
    lineHeight: 18,
  },
  appDate: {
    fontSize: 11,
    color: "#9CA3AF",
  },
  cardFooter: {
    marginTop: 4,
  },
  detailsToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
  },
  detailsToggleText: {
    color: "#4F46E5",
    fontWeight: "600",
    fontSize: 13,
  },
  expandedDetails: {
    marginTop: 10,
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#F9FAFB",
    gap: 10,
  },
  detailSection: {
    gap: 2,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#4B5563",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  detailValue: {
    fontSize: 13,
    color: "#374151",
    lineHeight: 18,
  },
  docRow: {
    marginTop: 4,
    gap: 10,
  },
  imagePreviewBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  previewImage: {
    width: 42,
    height: 42,
    borderRadius: 8,
  },
  previewLabel: {
    fontSize: 13,
    color: "#374151",
    fontWeight: "500",
  },
  docButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  docButtonText: {
    marginLeft: 8,
    color: "#4F46E5",
    fontWeight: "600",
  },
  appActions: {
    flexDirection: "row",
    gap: 10,
  },
  approveButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#10B981",
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  rejectButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#EF4444",
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
  },
  // Seller Card
  sellerCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    gap: 12,
  },
  sellerHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  sellerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#D1FAE5",
    alignItems: "center",
    justifyContent: "center",
  },
  sellerInfo: {
    flex: 1,
  },
  sellerName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  sellerOwner: {
    fontSize: 12,
    color: "#6B7280",
  },
  sellerStats: {
    flexDirection: "row",
    gap: 16,
  },
  sellerStat: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1a1a1a",
  },
  statLabel: {
    fontSize: 11,
    color: "#9CA3AF",
  },
  suspendButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#EF4444",
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  suspendText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#DC2626",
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
});
