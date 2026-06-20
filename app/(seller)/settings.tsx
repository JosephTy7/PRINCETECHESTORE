"use client";

import { useMarketplace } from "@/contexts/marketplace-context";
import { useAppDispatch } from "@/store/hooks";
import { mockSellerService } from "@/services/mock/marketplace-service";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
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

export default function StoreSettingsScreen() {
  const { currentSeller, refreshSeller } = useMarketplace();
  const dispatch = useAppDispatch();

  const [storeName, setStoreName] = useState(currentSeller?.businessName || "");
  const [description, setDescription] = useState(
    currentSeller?.businessDescription || ""
  );
  const [phone, setPhone] = useState(currentSeller?.contactInfo.phone || "");
  const [email, setEmail] = useState(currentSeller?.contactInfo.email || "");
  const [address, setAddress] = useState(
    currentSeller?.contactInfo.address || ""
  );
  const [facebook, setFacebook] = useState(
    currentSeller?.socialLinks.facebook || ""
  );
  const [instagram, setInstagram] = useState(
    currentSeller?.socialLinks.instagram || ""
  );
  const [whatsapp, setWhatsapp] = useState(
    currentSeller?.socialLinks.whatsapp || ""
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!currentSeller) return;
    setSaving(true);
    try {
      await mockSellerService.updateStoreSettings(currentSeller.id, {
        businessName: storeName,
        businessDescription: description,
        contactInfo: {
          phone,
          email,
          address,
        },
        socialLinks: {
          facebook,
          instagram,
          whatsapp,
        },
      });
      await refreshSeller();
      Alert.alert("Success", "Store settings updated");
    } catch (err) {
      Alert.alert("Error", "Failed to update settings");
    } finally {
      setSaving(false);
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
          <Text style={styles.headerTitle}>Store Settings</Text>
        </View>
        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={styles.saveButtonText}>
            {saving ? "Saving..." : "Save"}
          </Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Store Preview */}
          <View style={styles.previewSection}>
            <View style={styles.previewBanner}>
              <View style={styles.previewLogo}>
                <Ionicons name="storefront" size={32} color="#4F46E5" />
              </View>
              <Text style={styles.previewName}>{storeName || "Your Store"}</Text>
              <Text style={styles.previewDescription} numberOfLines={2}>
                {description || "Store description"}
              </Text>
            </View>
          </View>

          {/* Store Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Store Information</Text>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Store Name</Text>
              <TextInput
                style={styles.formInput}
                value={storeName}
                onChangeText={setStoreName}
                placeholder="Enter store name"
              />
            </View>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Description</Text>
              <TextInput
                style={[styles.formInput, styles.formTextarea]}
                value={description}
                onChangeText={setDescription}
                placeholder="Describe your store"
                multiline
                numberOfLines={4}
              />
            </View>
          </View>

          {/* Contact Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Contact Information</Text>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Phone Number</Text>
              <TextInput
                style={styles.formInput}
                value={phone}
                onChangeText={setPhone}
                placeholder="+260 XX XXX XXXX"
                keyboardType="phone-pad"
              />
            </View>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Email Address</Text>
              <TextInput
                style={styles.formInput}
                value={email}
                onChangeText={setEmail}
                placeholder="store@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Business Address</Text>
              <TextInput
                style={[styles.formInput, styles.formTextarea]}
                value={address}
                onChangeText={setAddress}
                placeholder="Enter your business address"
                multiline
                numberOfLines={3}
              />
            </View>
          </View>

          {/* Social Links */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Social Links</Text>
            <View style={styles.formGroup}>
              <View style={styles.inputWithIcon}>
                <Ionicons name="logo-facebook" size={20} color="#1877F2" />
                <TextInput
                  style={styles.iconInput}
                  value={facebook}
                  onChangeText={setFacebook}
                  placeholder="Facebook URL"
                  autoCapitalize="none"
                  keyboardType="url"
                />
              </View>
            </View>
            <View style={styles.formGroup}>
              <View style={styles.inputWithIcon}>
                <Ionicons name="logo-instagram" size={20} color="#E4405F" />
                <TextInput
                  style={styles.iconInput}
                  value={instagram}
                  onChangeText={setInstagram}
                  placeholder="Instagram URL"
                  autoCapitalize="none"
                  keyboardType="url"
                />
              </View>
            </View>
            <View style={styles.formGroup}>
              <View style={styles.inputWithIcon}>
                <Ionicons name="logo-whatsapp" size={20} color="#25D366" />
                <TextInput
                  style={styles.iconInput}
                  value={whatsapp}
                  onChangeText={setWhatsapp}
                  placeholder="WhatsApp number/link"
                  autoCapitalize="none"
                />
              </View>
            </View>
          </View>

          {/* Store Status */}
          {currentSeller && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Store Status</Text>
              <View style={styles.statusCard}>
                <View style={styles.statusRow}>
                  <Text style={styles.statusLabel}>Status</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor:
                          currentSeller.status === "approved"
                            ? "#D1FAE5"
                            : "#FEF3C7",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusBadgeText,
                        {
                          color:
                            currentSeller.status === "approved"
                              ? "#10B981"
                              : "#D97706",
                        },
                      ]}
                    >
                      {currentSeller.status.charAt(0).toUpperCase() +
                        currentSeller.status.slice(1)}
                    </Text>
                  </View>
                </View>
                <View style={styles.statusRow}>
                  <Text style={styles.statusLabel}>Verification</Text>
                  <View style={styles.verifiedBadge}>
                    <Ionicons
                      name={
                        currentSeller.verified
                          ? "checkmark-circle"
                          : "time-outline"
                      }
                      size={16}
                      color={currentSeller.verified ? "#10B981" : "#D97706"}
                    />
                    <Text
                      style={[
                        styles.verifiedText,
                        {
                          color: currentSeller.verified
                            ? "#10B981"
                            : "#D97706",
                        },
                      ]}
                    >
                      {currentSeller.verified ? "Verified" : "Pending"}
                    </Text>
                  </View>
                </View>
                <View style={styles.statusRow}>
                  <Text style={styles.statusLabel}>Total Products</Text>
                  <Text style={styles.statusValue}>
                    {currentSeller.totalProducts}
                  </Text>
                </View>
                <View style={styles.statusRow}>
                  <Text style={styles.statusLabel}>Total Revenue</Text>
                  <Text style={styles.statusValue}>
                    ZMW {currentSeller.revenue.toLocaleString()}
                  </Text>
                </View>
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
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
  saveButton: {
    backgroundColor: "#4F46E5",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  content: {
    flex: 1,
    padding: 16,
  },
  // Preview
  previewSection: {
    marginBottom: 24,
  },
  previewBanner: {
    backgroundColor: "#EEF2FF",
    borderRadius: 12,
    padding: 24,
    alignItems: "center",
    gap: 12,
  },
  previewLogo: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  previewName: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1a1a1a",
  },
  previewDescription: {
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
  },
  // Sections
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 12,
  },
  // Form
  formGroup: {
    marginBottom: 14,
  },
  formLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 6,
  },
  formInput: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: "#1a1a1a",
  },
  formTextarea: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  inputWithIcon: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    paddingHorizontal: 12,
    gap: 10,
  },
  iconInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: "#1a1a1a",
  },
  // Status
  statusCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 12,
  },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statusLabel: {
    fontSize: 14,
    color: "#6B7280",
  },
  statusValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  verifiedText: {
    fontSize: 13,
    fontWeight: "600",
  },
});