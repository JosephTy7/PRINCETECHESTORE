"use client";

import AdminProfileSection from "@/components/marketplace/AdminProfileSection";
import ApplyAsSellerSection from "@/components/marketplace/ApplyAsSellerSection";
import SellerProfileSection from "@/components/marketplace/SellerProfileSection";
import { useAuth } from "@/contexts/auth-context";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout as reduxLogout } from "@/store/slices/authSlice";
import { fetchOrderCount } from "@/store/slices/ordersSlice";
import { fetchReviewCount } from "@/store/slices/reviewsSlice";
import { fetchWishlist } from "@/store/slices/wishlistSlice";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect } from "react";
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProfileScreen() {
  const { user: ctxUser, logout: ctxLogout } = useAuth();
  const reduxUser = useAppSelector((s) => s.auth.user);
  const authInitialized = useAppSelector((s) => s.auth.isInitialized);
  const dispatch = useAppDispatch();
  const totalOrders = useAppSelector((s) => s.orders.totalOrders);
  const totalReviews = useAppSelector((s) => s.reviews.totalReviews);
  const wishlistItems = useAppSelector((s) => s.wishlist.items);

  useEffect(() => {
    // Only fetch data after auth is initialized
    if (authInitialized) {
      dispatch(fetchOrderCount());
      dispatch(fetchReviewCount());
      if (reduxUser || ctxUser) {
        dispatch(fetchWishlist());
      }
    }
  }, [dispatch, authInitialized, reduxUser, ctxUser]);

  // Use Redux user if available, otherwise fall back to context user
  const user = reduxUser
    ? {
        firstName: reduxUser.first_name,
        lastName: reduxUser.last_name,
        email: reduxUser.email,
      }
    : ctxUser;

  const handleLogout = async () => {
    try {
      const logoutTasks: Promise<unknown>[] = [];

      if (reduxUser) {
        logoutTasks.push(dispatch(reduxLogout()).unwrap());
      }

      if (ctxUser) {
        logoutTasks.push(ctxLogout());
      }

      await Promise.allSettled(logoutTasks);
    } catch (error) {
      console.error("Logout failed:", error);
      throw error;
    }
  };

  if (!user) {
    return (
      <View style={styles.loginContainer}>
        <Ionicons name="person-circle-outline" size={80} color="#ccc" />
        <Text style={styles.loginTitle}>Login to your account</Text>
        <Text style={styles.loginSubtitle}>
          Access your orders, wishlist, and more
        </Text>
        <TouchableOpacity
          style={styles.loginButton}
          onPress={() => router.push("/(auth)/login")}
        >
          <Text style={styles.loginButtonText}>Login</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.registerButton}
          onPress={() => router.push("/(auth)/register")}
        >
          <Text style={styles.registerButtonText}>Create Account</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const confirmLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          try {
            await handleLogout();
          } catch (error) {
            console.error("Logout cleanup failed:", error);
          } finally {
            try {
              await router.replace("/(auth)/login" as any);
            } catch (navError) {
              console.error("Logout navigation failed:", navError);
            }
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user?.firstName?.[0]}
            {user?.lastName?.[0]}
          </Text>
        </View>
        <Text style={styles.name}>
          {user?.firstName} {user?.lastName}
        </Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      <View style={styles.roleAccessSection}>
        <SellerProfileSection />
        <AdminProfileSection />
        <ApplyAsSellerSection />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{totalOrders || 0}</Text>
            <Text style={styles.statLabel}>Orders</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{wishlistItems?.length || 0}</Text>
            <Text style={styles.statLabel}>Wishlist</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{totalReviews || 0}</Text>
            <Text style={styles.statLabel}>Reviews</Text>
          </View>
        </View>

        {/* Menu Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>My Account</Text>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push("/orders")}
          >
            <View style={styles.menuLeft}>
              <Ionicons name="receipt-outline" size={24} color="#000" />
              <Text style={styles.menuText}>My Orders</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push("/(tabs)/wishlist")}
          >
            <View style={styles.menuLeft}>
              <Ionicons name="heart-outline" size={24} color="#000" />
              <Text style={styles.menuText}>Wishlist</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push("/payment-methods")}
          >
            <View style={styles.menuLeft}>
              <Ionicons name="card-outline" size={24} color="#000" />
              <Text style={styles.menuText}>Payment Methods</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push("/support")}
          >
            <View style={styles.menuLeft}>
              <Ionicons name="help-circle-outline" size={24} color="#000" />
              <Text style={styles.menuText}>Help Center</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push("/about")}
          >
            <View style={styles.menuLeft}>
              <Ionicons
                name="information-circle-outline"
                size={24}
                color="#000"
              />
              <Text style={styles.menuText}>About</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push("/terms")}
          >
            <View style={styles.menuLeft}>
              <Ionicons name="document-text-outline" size={24} color="#000" />
              <Text style={styles.menuText}>Terms & Conditions</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <TouchableOpacity style={styles.logoutButton} onPress={confirmLogout}>
            <Ionicons name="log-out-outline" size={24} color="#ff0000" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  roleAccessSection: {
    backgroundColor: "#fff",
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  loginContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#fff",
  },
  loginTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#007bff",
    marginTop: 16,
  },
  loginSubtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 8,
    marginBottom: 24,
    textAlign: "center",
  },
  loginButton: {
    backgroundColor: "#007bff",
    paddingHorizontal: 48,
    paddingVertical: 14,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
    marginBottom: 12,
  },
  loginButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  registerButton: {
    backgroundColor: "#fff",
    paddingHorizontal: 48,
    paddingVertical: 14,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#007bff",
  },
  registerButtonText: {
    color: "#007bff",
    fontSize: 16,
    fontWeight: "600",
  },
  header: {
    backgroundColor: "#007bff",
    padding: 24,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#0056b3",
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#007bff",
  },
  name: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: "#fff",
  },
  statsContainer: {
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 16,
    gap: 12,
    marginTop: 8,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    padding: 16,
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#007bff",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
  },
  section: {
    backgroundColor: "#fff",
    marginTop: 8,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#007bff",
    marginBottom: 12,
    textTransform: "uppercase",
  },
  menuItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f5f5f5",
  },
  menuLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  menuText: {
    fontSize: 16,
    color: "#000",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingVertical: 16,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ff0000",
  },
});
