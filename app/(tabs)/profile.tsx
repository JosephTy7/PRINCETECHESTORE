"use client";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout as reduxLogout } from "@/store/slices/authSlice";
import { fetchOrderCount } from "@/store/slices/ordersSlice";
import { fetchReviewCount } from "@/store/slices/reviewsSlice";
import { fetchWishlist } from "@/store/slices/wishlistSlice";
import { useToast } from "@/contexts/toast-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const TEAL = "rgb(29, 178, 192)";
const DEEP_BLUE = "rgb(11, 119, 176)";
const TEXT_PRIMARY = "#111827";
const TEXT_SECONDARY = "#6B7280";
const TEXT_MUTED = "#9CA3AF";
const BG_WHITE = "#fff";
const SURFACE = "#F5F7FA";
const BORDER = "#F3F4F6";

export default function ProfileScreen() {
  const reduxUser = useAppSelector((s) => s.auth.user);
  const authInitialized = useAppSelector((s) => s.auth.isInitialized);
  const dispatch = useAppDispatch();
  const totalOrders = useAppSelector((s) => s.orders.totalOrders);
  const totalReviews = useAppSelector((s) => s.reviews.totalReviews);
  const wishlistItems = useAppSelector((s) => s.wishlist.items);
  const { addToast } = useToast();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (authInitialized) {
      dispatch(fetchOrderCount());
      dispatch(fetchReviewCount());
      if (reduxUser) {
        dispatch(fetchWishlist());
      }
    }
  }, [dispatch, authInitialized, reduxUser]);

  useEffect(() => {
    if (reduxUser) {
      setFirstName(reduxUser.first_name || "");
      setLastName(reduxUser.last_name || "");
      setPhone(reduxUser.phone_number || "");
      setCity(reduxUser.profile?.location || "");
    }
  }, [reduxUser]);

  const user = reduxUser
    ? {
        firstName: reduxUser.first_name,
        lastName: reduxUser.last_name,
        email: reduxUser.email,
      }
    : null;

  const confirmLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log Out",
        style: "destructive",
        onPress: async () => {
          await dispatch(reduxLogout()).unwrap();
          router.replace("/(tabs)/profile");
        },
      },
    ]);
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      // TODO: wire to API — dispatch(updateUserProfile({ ... }))
      await new Promise((r) => setTimeout(r, 600));
      addToast("Profile updated", "success");
    } catch {
      addToast("Failed to update profile", "error");
    } finally {
      setSaving(false);
    }
  };

  const memberYear = reduxUser?.created_at
    ? new Date(reduxUser.created_at).getFullYear().toString()
    : new Date().getFullYear().toString();

  if (!user) {
    return (
      <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
        <View style={styles.loginContainer}>
          <View style={styles.loginAvatar}>
            <Ionicons name="person-outline" size={40} color={BG_WHITE} />
          </View>
          <Text style={styles.loginTitle}>Welcome Back</Text>
          <Text style={styles.loginSubtitle}>
            Sign in to access your orders, wishlist, and more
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
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Profile Hero */}
          <View style={styles.hero}>
            <View style={styles.avatarWrap}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {user.firstName?.[0]}
                  {user.lastName?.[0]}
                </Text>
              </View>
              <View style={styles.editBadge}>
                <Ionicons name="camera" size={14} color={BG_WHITE} />
              </View>
            </View>
            <Text style={styles.name}>
              {user.firstName} {user.lastName}
            </Text>
            <Text style={styles.email}>{user.email}</Text>
            {city ? <Text style={styles.meta}>{city}</Text> : null}
          </View>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <TouchableOpacity
              style={styles.statItem}
              onPress={() => router.push("/orders")}
              activeOpacity={0.7}
            >
              <Text style={styles.statValue}>{totalOrders ?? 0}</Text>
              <Text style={styles.statLabel}>Orders</Text>
            </TouchableOpacity>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {wishlistItems?.length ?? 0}
              </Text>
              <Text style={styles.statLabel}>Wishlist</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{totalReviews ?? 0}</Text>
              <Text style={styles.statLabel}>Reviews</Text>
            </View>
          </View>

          {/* Shopping */}
          <Text style={styles.sectionTitle}>Shopping</Text>
          <View style={styles.section}>
            {menuItem(
              "receipt-outline",
              "My Orders",
              () => router.push("/orders"),
            )}
            {menuItem(
              "heart-outline",
              "Wishlist",
              () => router.push("/(tabs)/wishlist"),
            )}
            {menuItem(
              "desktop-outline",
              "Build PC",
              () => router.push("/custom-pc"),
            )}
          </View>

          {/* Account */}
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.section}>
            <View style={styles.editBlock}>
              <View style={styles.fieldRow}>
                <View style={styles.fieldHalf}>
                  <Text style={styles.fieldLabel}>First Name</Text>
                  <TextInput
                    style={styles.fieldInput}
                    value={firstName}
                    onChangeText={setFirstName}
                    placeholder="First name"
                    placeholderTextColor={TEXT_MUTED}
                  />
                </View>
                <View style={styles.fieldHalf}>
                  <Text style={styles.fieldLabel}>Last Name</Text>
                  <TextInput
                    style={styles.fieldInput}
                    value={lastName}
                    onChangeText={setLastName}
                    placeholder="Last name"
                    placeholderTextColor={TEXT_MUTED}
                  />
                </View>
              </View>
              <Text style={styles.fieldLabel}>Phone</Text>
              <TextInput
                style={styles.fieldInput}
                value={phone}
                onChangeText={setPhone}
                placeholder="Phone number"
                placeholderTextColor={TEXT_MUTED}
                keyboardType="phone-pad"
              />
              <Text style={styles.fieldLabel}>City</Text>
              <TextInput
                style={styles.fieldInput}
                value={city}
                onChangeText={setCity}
                placeholder="City"
                placeholderTextColor={TEXT_MUTED}
              />
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSaveProfile}
                disabled={saving}
              >
                <Text style={styles.saveButtonText}>
                  {saving ? "Saving..." : "Save Changes"}
                </Text>
              </TouchableOpacity>
            </View>
            {menuItem(
              "card-outline",
              "Payment Methods",
              () => router.push("/payment-methods"),
            )}
          </View>

          {/* Support */}
          <Text style={styles.sectionTitle}>Support</Text>
          <View style={styles.section}>
            {menuItem(
              "help-circle-outline",
              "Help Center",
              () => router.push("/support"),
            )}
            {menuItem(
              "information-circle-outline",
              "About",
              () => router.push("/about"),
            )}
            {menuItem(
              "document-text-outline",
              "Terms & Conditions",
              () => router.push("/terms"),
            )}
          </View>

          {/* Logout */}
          <TouchableOpacity style={styles.logoutButton} onPress={confirmLogout}>
            <Ionicons name="log-out-outline" size={20} color="#EF4444" />
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>

          <View style={{ height: 32 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function menuItem(
  icon: keyof typeof Ionicons.glyphMap,
  label: string,
  onPress: () => void,
) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <View style={styles.menuIconContainer}>
        <Ionicons name={icon} size={18} color={TEAL} />
      </View>
      <Text style={styles.menuLabel}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={TEXT_MUTED} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: SURFACE },
  scrollContent: { paddingBottom: 32 },

  /* Login */
  loginContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    backgroundColor: BG_WHITE,
  },
  loginAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: TEAL,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  loginTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: TEXT_PRIMARY,
    marginBottom: 8,
  },
  loginSubtitle: {
    fontSize: 14,
    color: TEXT_SECONDARY,
    textAlign: "center",
    marginBottom: 32,
    lineHeight: 20,
  },
  loginButton: {
    backgroundColor: TEAL,
    paddingVertical: 14,
    borderRadius: 10,
    width: "100%",
    alignItems: "center",
    marginBottom: 12,
  },
  loginButtonText: { color: BG_WHITE, fontSize: 16, fontWeight: "600" },
  registerButton: {
    backgroundColor: BG_WHITE,
    paddingVertical: 14,
    borderRadius: 10,
    width: "100%",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: TEAL,
  },
  registerButtonText: { color: TEAL, fontSize: 16, fontWeight: "600" },

  /* Hero */
  hero: {
    alignItems: "center",
    paddingTop: 32,
    paddingBottom: 24,
    backgroundColor: BG_WHITE,
  },
  avatarWrap: { position: "relative", marginBottom: 14 },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: TEAL,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: { fontSize: 30, fontWeight: "700", color: BG_WHITE },
  editBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: DEEP_BLUE,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: BG_WHITE,
  },
  name: {
    fontSize: 20,
    fontWeight: "700",
    color: TEXT_PRIMARY,
    marginBottom: 4,
  },
  email: { fontSize: 14, color: TEXT_SECONDARY },
  meta: { fontSize: 13, color: TEXT_MUTED, marginTop: 2 },

  /* Stats */
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: BG_WHITE,
    paddingVertical: 20,
    paddingHorizontal: 16,
    marginBottom: 8,
    borderTopWidth: 1,
    borderTopColor: BORDER,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  statItem: { flex: 1, alignItems: "center" },
  statValue: {
    fontSize: 22,
    fontWeight: "700",
    color: DEEP_BLUE,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: "500",
    color: TEXT_SECONDARY,
  },

  /* Section */
  sectionTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: TEXT_MUTED,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 8,
  },
  section: {
    backgroundColor: BG_WHITE,
    borderTopWidth: 1,
    borderTopColor: BORDER,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },

  /* Menu Item */
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  menuIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  menuLabel: { flex: 1, fontSize: 15, fontWeight: "500", color: TEXT_PRIMARY },

  /* Edit Profile */
  editBlock: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  fieldRow: { flexDirection: "row", gap: 10 },
  fieldHalf: { flex: 1 },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "500",
    color: TEXT_SECONDARY,
    marginBottom: 6,
    marginTop: 8,
  },
  fieldInput: {
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: TEXT_PRIMARY,
    backgroundColor: SURFACE,
  },
  saveButton: {
    backgroundColor: TEAL,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 16,
  },
  saveButtonText: { color: BG_WHITE, fontSize: 15, fontWeight: "600" },

  /* Logout */
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    marginTop: 24,
    marginHorizontal: 16,
    backgroundColor: BG_WHITE,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#FEE2E2",
  },
  logoutText: { fontSize: 15, fontWeight: "600", color: "#EF4444" },
});
