"use client";

import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import { router } from "expo-router";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AboutScreen() {
  const expoConfig =
    (Constants as any).expoConfig ?? (Constants as any).manifest;
  const taglineText =
    expoConfig?.extra?.motto ??
    expoConfig?.description ??
    "Your Cheapest Supplier for Gaming & Workstation Gear";
  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>About Us</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <View style={styles.logoContainer}>
            <Ionicons name="storefront" size={64} color="#000" />
          </View>
          <Text style={styles.appName}>Prince Tech Innovations</Text>
          <Text style={styles.tagline}>{taglineText}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About Us</Text>
          <Text style={styles.paragraph}>
            Prince Tech Innovations is your trusted online marketplace,
            dedicated to connecting local Zambian sellers with buyers
            nationwide. We empower local businesses and provide customers with a
            seamless, affordable, and reliable shopping experience.
          </Text>
          <Text style={styles.paragraph}>
            Our Mission: To make online shopping in Zambia accessible and
            trustworthy by supporting local entrepreneurs and offering familiar
            payment methods and dependable delivery services.
          </Text>
          <Text style={styles.paragraph}>
            Contact Us at: 0771625854/ 0967997858
            princetechinovationltd@gmail.com
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Why Choose Us</Text>

          <View style={styles.featureItem}>
            <View style={[styles.featureIcon, { backgroundColor: "#f0f0f0" }]}>
              <Ionicons name="shield-checkmark" size={24} color="rgb(11, 119, 176)" />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Verified Sellers</Text>
              <Text style={styles.featureText}>
                Shop with confidence from verified local sellers
              </Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <View style={[styles.featureIcon, { backgroundColor: "#f0f0f0" }]}>
              <Ionicons name="card" size={24} color="rgb(11, 119, 176)" />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Local Payment Methods</Text>
              <Text style={styles.featureText}>
                Pay with Mobile Money or Cash on Delivery
              </Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <View style={[styles.featureIcon, { backgroundColor: "#f0f0f0" }]}>
              <Ionicons name="bicycle" size={24} color="rgb(11, 119, 176)" />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Fast Delivery</Text>
              <Text style={styles.featureText}>
                Quick delivery across Zambia
              </Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <View style={[styles.featureIcon, { backgroundColor: "#f0f0f0" }]}>
              <Ionicons name="chatbubbles" size={24} color="rgb(11, 119, 176)" />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Direct Communication</Text>
              <Text style={styles.featureText}>
                Chat with sellers via WhatsApp
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Our Impact</Text>

          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>1000+</Text>
              <Text style={styles.statLabel}>Products</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>500+</Text>
              <Text style={styles.statLabel}>Sellers</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>5000+</Text>
              <Text style={styles.statLabel}>Customers</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>10+</Text>
              <Text style={styles.statLabel}>Cities</Text>
            </View>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.version}>Version 1.0.0</Text>
          <Text style={styles.copyright}>
            © 2025 Prince Tech Innovations. All rights reserved.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#000",
  },
  scrollView: {
    flex: 1,
  },
  hero: {
    backgroundColor: "#fff",
    padding: 32,
    alignItems: "center",
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  appName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 8,
  },
  tagline: {
    fontSize: 14,
    color: "#666",
  },
  section: {
    backgroundColor: "#fff",
    padding: 16,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 16,
  },
  paragraph: {
    fontSize: 14,
    color: "#666",
    lineHeight: 22,
    marginBottom: 12,
  },
  featureItem: {
    flexDirection: "row",
    marginBottom: 20,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#000",
    marginBottom: 4,
  },
  featureText: {
    fontSize: 13,
    color: "#666",
    lineHeight: 18,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: "#f8f8f8",
    padding: 20,
    borderRadius: 12,
    alignItems: "center",
  },
  statValue: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
  },
  footer: {
    backgroundColor: "#fff",
    padding: 24,
    alignItems: "center",
    marginTop: 8,
  },
  version: {
    fontSize: 12,
    color: "#999",
    marginBottom: 4,
  },
  copyright: {
    fontSize: 12,
    color: "#999",
  },
});
