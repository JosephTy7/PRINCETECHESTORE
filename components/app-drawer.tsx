"use client";

import { useAuth } from "@/hooks/use-auth";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  Animated,
  Dimensions,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const DRAWER_WIDTH = Math.min(300, SCREEN_WIDTH * 0.82);

interface DrawerContextValue {
  open: () => void;
  close: () => void;
  isOpen: boolean;
}

const DrawerContext = createContext<DrawerContextValue | null>(null);

export function AppDrawerProvider({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = useState(false);
  const open = useCallback(() => setVisible(true), []);
  const close = useCallback(() => setVisible(false), []);

  return (
    <DrawerContext.Provider value={{ open, close, isOpen: visible }}>
      {children}
      <AppSidebar visible={visible} onClose={close} />
    </DrawerContext.Provider>
  );
}

export function useAppDrawer() {
  const ctx = useContext(DrawerContext);
  if (!ctx) throw new Error("useAppDrawer must be used inside AppDrawerProvider");
  return ctx;
}

interface NavItem {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  route?: string;
  onPress?: () => void;
  badge?: string;
}

function AppSidebar({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const dispatch = useAppDispatch();
  const { user, isAuthenticated, logout } = useAuth();
  const cart = useAppSelector((s) => s.cart.cart);
  const wishlist = useAppSelector((s) => s.wishlist.items);

  const slideAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: visible ? 0 : -DRAWER_WIDTH,
        damping: 22,
        stiffness: 180,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: visible ? 1 : 0,
        duration: visible ? 220 : 180,
        useNativeDriver: true,
      }),
    ]).start();
  }, [visible, slideAnim, fadeAnim]);

  const navigate = useCallback(
    (route: string) => {
      onClose();
      setTimeout(() => router.push(route as any), 250);
    },
    [onClose],
  );

  const cartCount =
    cart?.items?.reduce((sum, it) => sum + (it.quantity || 0), 0) ?? 0;
  const wishlistCount = wishlist?.length ?? 0;

  const displayName = user?.first_name
    ? `${user.first_name} ${user.last_name || ""}`
    : user?.username || "Guest";
  const initials = displayName
    .split(" ")
    .slice(0, 2)
    .map((n) => n.charAt(0).toUpperCase())
    .join("");

  const confirmLogout = () => {
    onClose();
    setTimeout(() => {
      logout();
      router.replace("/(tabs)" as any);
    }, 300);
  };

  const accountItems: NavItem[] = [
    { icon: "person-outline", label: "My Profile", route: "/profile" },
    {
      icon: "heart-outline",
      label: "Wishlist",
      route: "/(tabs)/wishlist",
      badge: wishlistCount > 0 ? String(wishlistCount) : undefined,
    },
    {
      icon: "cart-outline",
      label: "Cart",
      route: "/cart",
      badge: cartCount > 0 ? String(cartCount) : undefined,
    },
    { icon: "receipt-outline", label: "Orders", route: "/orders" },
  ];

  const discoverItems: NavItem[] = [
    { icon: "cube-outline", label: "Custom PC Builder", route: "/custom-pc" },
    { icon: "compass-outline", label: "Explore All", route: "/(tabs)/explore" },
  ];

  const supportItems: NavItem[] = [
    { icon: "help-circle-outline", label: "Support", route: "/support" },
    { icon: "settings-outline", label: "Settings", route: "/profile" },
  ];

  function renderItem(item: NavItem) {
    return (
      <TouchableOpacity
        key={item.label}
        style={styles.menuItem}
        onPress={() => navigate(item.route!)}
        activeOpacity={0.65}
      >
        <View style={styles.menuIconWrap}>
          <Ionicons name={item.icon as any} size={19} color="#6B7280" />
        </View>
        <Text style={styles.menuLabel}>{item.label}</Text>
        {item.badge ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{item.badge}</Text>
          </View>
        ) : null}
        <Ionicons name="chevron-forward" size={14} color="#9CA3AF" style={{ opacity: 0.4 }} />
      </TouchableOpacity>
    );
  }

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <Animated.View style={[styles.overlay, { opacity: fadeAnim }]} />
      </TouchableWithoutFeedback>

      <Animated.View style={[styles.sidebar, { transform: [{ translateX: slideAnim }] }]}>
        <View style={styles.sidebarInner}>
          {/* Header */}
          <View style={styles.headerRow}>
            <Image
              source={require("../assets/images/logo.png")}
              style={styles.logo}
              resizeMode="contain"
            />
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.75}>
              <Ionicons name="close" size={18} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {/* Profile card */}
          <TouchableOpacity
            style={styles.profileCard}
            onPress={() => navigate("/profile")}
            activeOpacity={0.8}
          >
            <View style={styles.avatarRing}>
              <View style={styles.avatarBg}>
                <Text style={styles.initials}>{initials}</Text>
              </View>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.profileName} numberOfLines={1}>
                {displayName}
              </Text>
              <Text style={styles.profileEmail} numberOfLines={1}>
                {isAuthenticated ? user?.email : "Sign in to your account"}
              </Text>
            </View>
          </TouchableOpacity>

          {/* Menu */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.menuContent}
            bounces={false}
          >
            <View style={styles.divider} />
            <Text style={styles.sectionLabel}>ACCOUNT</Text>
            <View style={styles.menuGroup}>
              {accountItems.map(renderItem)}
            </View>

            <View style={styles.divider} />
            <Text style={styles.sectionLabel}>DISCOVER</Text>
            <View style={styles.menuGroup}>
              {discoverItems.map(renderItem)}
            </View>

            <View style={styles.divider} />
            <Text style={styles.sectionLabel}>SUPPORT</Text>
            <View style={styles.menuGroup}>
              {supportItems.map(renderItem)}
            </View>

            <View style={styles.divider} />
            {isAuthenticated ? (
              <TouchableOpacity
                style={styles.menuItem}
                onPress={confirmLogout}
                activeOpacity={0.65}
              >
                <View style={styles.menuIconWrap}>
                  <Ionicons name="log-out-outline" size={19} color="#DC2626" />
                </View>
                <Text style={[styles.menuLabel, { color: "#DC2626" }]}>Log Out</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => navigate("/login")}
                activeOpacity={0.65}
              >
                <View style={styles.menuIconWrap}>
                  <Ionicons name="log-in-outline" size={19} color="rgb(29, 178, 192)" />
                </View>
                <Text style={[styles.menuLabel, { color: "rgb(29, 178, 192)" }]}>Sign In</Text>
              </TouchableOpacity>
            )}
          </ScrollView>
        </View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(10,12,16,0.52)",
  },
  sidebar: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: DRAWER_WIDTH,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 14,
  },
  sidebarInner: {
    flex: 1,
    paddingTop: 60,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  logo: {
    width: 100,
    height: 30,
  },
  closeBtn: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 12,
    gap: 12,
  },
  avatarRing: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: "rgb(29, 178, 192)",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  avatarBg: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "rgba(29, 178, 192, 0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  initials: {
    fontSize: 18,
    fontWeight: "700",
    color: "rgb(29, 178, 192)",
  },
  profileName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
  },
  profileEmail: {
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 2,
  },
  menuContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "#9CA3AF",
    letterSpacing: 1.1,
    marginTop: 12,
    marginBottom: 4,
    marginLeft: 2,
  },
  menuGroup: {},
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 4,
    gap: 10,
  },
  menuIconWrap: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  menuLabel: {
    flex: 1,
    fontSize: 14,
    color: "#111827",
    fontWeight: "500",
  },
  badge: {
    backgroundColor: "rgba(29, 178, 192, 0.1)",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 11,
    color: "rgb(29, 178, 192)",
    fontWeight: "600",
  },
  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 4,
    opacity: 0.65,
  },
});
