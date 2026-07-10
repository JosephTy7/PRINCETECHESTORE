"use client";

import { userService } from "@/services/api/users";
import { useAppDispatch } from "@/store/hooks";
import type { User as AppUser } from "@/store/slices/authSlice";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
    Alert,
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const ROLE_COLORS: Record<string, { bg: string; text: string }> = {
  buyer: { bg: "#DBEAFE", text: "#3B82F6" },
  seller: { bg: "#D1FAE5", text: "#10B981" },
  admin: { bg: "#FEE2E2", text: "#DC2626" },
};

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  active: { bg: "#D1FAE5", text: "#10B981" },
  suspended: { bg: "#FEF3C7", text: "#D97706" },
  banned: { bg: "#FCE4EC", text: "#EF4444" },
};

export default function AdminUsersScreen() {
  const dispatch = useAppDispatch();
  const [users, setUsers] = useState<AppUser[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const resp = await userService.getUsers({ page_size: 200 });
      setUsers(resp.results || []);
    } catch (err) {
      console.error("Failed to load users", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSuspend = (userId: string, userName: string) => {
    Alert.alert(
      "Suspend User",
      `Suspend ${userName}? They will not be able to access the platform.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Suspend",
          style: "destructive",
          onPress: async () => {
            try {
              await userService.suspendUser(Number(userId)).catch(async () => {
                // Try activate/deactivate by id string fallback
                await userService.suspendUser(Number(userId));
              });
              await loadUsers();
              Alert.alert("Done", "User suspended");
            } catch (err) {
              Alert.alert("Error", "Failed to suspend user");
            }
          },
        },
      ],
    );
  };

  const handleReactivate = (userId: string, userName: string) => {
    Alert.alert("Reactivate User", `Reactivate ${userName}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Reactivate",
        onPress: async () => {
          try {
            await userService.activateUser(Number(userId)).catch(async () => {
              await userService.activateUser(Number(userId));
            });
            await loadUsers();
            Alert.alert("Done", "User reactivated");
          } catch (err) {
            Alert.alert("Error", "Failed to reactivate user");
          }
        },
      },
    ]);
  };

  const filteredUsers = users.filter((u) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      u.firstName.toLowerCase().includes(q) ||
      u.lastName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.username.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
    );
  });

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#1a1a1a" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>User Management</Text>
        </View>
        <Text style={styles.count}>{filteredUsers.length} users</Text>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#9CA3AF" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search users..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#9CA3AF"
        />
      </View>

      <FlatList
        data={filteredUsers}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={64} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>No users found</Text>
          </View>
        }
        renderItem={({ item }) => {
          const roleColor = ROLE_COLORS[item.role] || {
            bg: "#F3F4F6",
            text: "#6B7280",
          };
          const statusColor = STATUS_COLORS[item.status] || {
            bg: "#F3F4F6",
            text: "#6B7280",
          };
          return (
            <View style={styles.userCard}>
              <View style={styles.userAvatar}>
                <Text style={styles.avatarText}>
                  {item.firstName[0]}
                  {item.lastName[0]}
                </Text>
              </View>
              <View style={styles.userInfo}>
                <View style={styles.userNameRow}>
                  <Text style={styles.userName}>
                    {item.firstName} {item.lastName}
                  </Text>
                  {item.verified && (
                    <Ionicons
                      name="checkmark-circle"
                      size={14}
                      color="#10B981"
                    />
                  )}
                </View>
                <Text style={styles.userEmail}>{item.email}</Text>
                <Text style={styles.userMeta}>@{item.username}</Text>
                <View style={styles.badges}>
                  <View
                    style={[
                      styles.roleBadge,
                      { backgroundColor: roleColor.bg },
                    ]}
                  >
                    <Text style={[styles.badgeText, { color: roleColor.text }]}>
                      {item.role}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: statusColor.bg },
                    ]}
                  >
                    <Text
                      style={[styles.badgeText, { color: statusColor.text }]}
                    >
                      {item.status}
                    </Text>
                  </View>
                </View>
              </View>
              <View style={styles.userActions}>
                {item.role !== "admin" && item.status === "active" && (
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() =>
                      handleSuspend(
                        item.id,
                        `${item.firstName} ${item.lastName}`,
                      )
                    }
                  >
                    <Ionicons name="pause-circle" size={20} color="#D97706" />
                  </TouchableOpacity>
                )}
                {item.role !== "admin" && item.status === "suspended" && (
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() =>
                      handleReactivate(
                        item.id,
                        `${item.firstName} ${item.lastName}`,
                      )
                    }
                  >
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color="#10B981"
                    />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          );
        }}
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
  count: {
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "500",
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
  userCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    gap: 12,
    alignItems: "center",
  },
  userAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#4F46E5",
  },
  userInfo: {
    flex: 1,
    gap: 2,
  },
  userNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  userName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  userEmail: {
    fontSize: 12,
    color: "#6B7280",
  },
  userMeta: {
    fontSize: 11,
    color: "#9CA3AF",
  },
  badges: {
    flexDirection: "row",
    gap: 6,
    marginTop: 4,
  },
  roleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  userActions: {
    flexDirection: "row",
    gap: 6,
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
});
