"use client";

import { useAppDispatch } from "@/store/hooks";
import { submitMerchantApplication } from "@/store/slices/marketplaceSlice";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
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

export default function MerchantApplyScreen() {
  const dispatch = useAppDispatch();
  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [tpin, setTpin] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [storeLogo, setStoreLogo] = useState<string | null>(null);
  const [storeLogoName, setStoreLogoName] = useState<string | null>(null);
  const [nrcDocument, setNrcDocument] = useState<string | null>(null);
  const [nrcDocumentName, setNrcDocumentName] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handlePickStoreLogo = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "image/*",
        copyToCacheDirectory: false,
      });
      if (result.type === "success") {
        setStoreLogo(result.uri);
        setStoreLogoName(result.name);
      }
    } catch (error: any) {
      Alert.alert("Upload Error", error.message || "Unable to select a logo");
    }
  };

  const handlePickNrcDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "*/*",
        copyToCacheDirectory: false,
      });
      if (result.type === "success") {
        setNrcDocument(result.uri);
        setNrcDocumentName(result.name);
      }
    } catch (error: any) {
      Alert.alert(
        "Upload Error",
        error.message || "Unable to select a document",
      );
    }
  };

  const handleSubmit = async () => {
    if (
      !fullName ||
      !businessName ||
      !phoneNumber ||
      !email ||
      !tpin ||
      !businessAddress
    ) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    setSubmitting(true);
    try {
      await dispatch(
        submitMerchantApplication({
          fullName,
          businessName,
          phoneNumber,
          email,
          tpin,
          businessAddress,
          businessDescription,
          storeLogo,
          nrcDocument,
        }),
      ).unwrap();
      Alert.alert(
        "Application Submitted",
        "Your merchant application has been submitted for review. You will be notified once it's approved.",
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ],
      );
    } catch (err: any) {
      Alert.alert("Error", err || "Failed to submit application");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1a1a1a" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Apply as Seller</Text>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Info Banner */}
          <View style={styles.infoBanner}>
            <Ionicons name="information-circle" size={20} color="#4F46E5" />
            <Text style={styles.infoText}>
              Fill in your details to apply as a merchant. Your application will
              be reviewed by our team.
            </Text>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Full Name *</Text>
            <TextInput
              style={styles.formInput}
              value={fullName}
              onChangeText={setFullName}
              placeholder="Enter your full name"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Business Name *</Text>
            <TextInput
              style={styles.formInput}
              value={businessName}
              onChangeText={setBusinessName}
              placeholder="Enter your business name"
            />
          </View>

          <View style={styles.formRow}>
            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={styles.formLabel}>Phone Number *</Text>
              <TextInput
                style={styles.formInput}
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                placeholder="+260 XX XXX XXXX"
                keyboardType="phone-pad"
              />
            </View>
            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={styles.formLabel}>Email *</Text>
              <TextInput
                style={styles.formInput}
                value={email}
                onChangeText={setEmail}
                placeholder="your@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>TPIN *</Text>
            <TextInput
              style={styles.formInput}
              value={tpin}
              onChangeText={setTpin}
              placeholder="Enter your TPIN number"
              keyboardType="number-pad"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Business Address *</Text>
            <TextInput
              style={[styles.formInput, styles.formTextarea]}
              value={businessAddress}
              onChangeText={setBusinessAddress}
              placeholder="Enter your business address"
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Business Description</Text>
            <TextInput
              style={[styles.formInput, styles.formTextarea]}
              value={businessDescription}
              onChangeText={setBusinessDescription}
              placeholder="Tell us about your business"
              multiline
              numberOfLines={4}
            />
          </View>

          {/* Document Upload Section */}
          <View style={styles.uploadSection}>
            <Text style={styles.formLabel}>Store Logo</Text>
            <TouchableOpacity
              style={styles.uploadBox}
              onPress={handlePickStoreLogo}
            >
              <Ionicons name="cloud-upload-outline" size={32} color="#9CA3AF" />
              <View style={styles.uploadContent}>
                <Text style={styles.uploadText}>
                  {storeLogoName ? storeLogoName : "Tap to upload store logo"}
                </Text>
                {storeLogo && (
                  <Text style={styles.uploadHint}>
                    Selected file will be saved with your application.
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.uploadSection}>
            <Text style={styles.formLabel}>NRC / Business Document</Text>
            <TouchableOpacity
              style={styles.uploadBox}
              onPress={handlePickNrcDocument}
            >
              <Ionicons name="document-outline" size={32} color="#9CA3AF" />
              <View style={styles.uploadContent}>
                <Text style={styles.uploadText}>
                  {nrcDocumentName
                    ? nrcDocumentName
                    : "Tap to upload NRC or business registration"}
                </Text>
                {nrcDocument && (
                  <Text style={styles.uploadHint}>
                    Selected file will be saved with your application.
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[
              styles.submitButton,
              submitting && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            <Text style={styles.submitButtonText}>
              {submitting ? "Submitting..." : "Submit Application"}
            </Text>
          </TouchableOpacity>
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
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1a1a1a",
  },
  content: {
    flex: 1,
    padding: 16,
  },
  infoBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#EEF2FF",
    padding: 14,
    borderRadius: 10,
    gap: 10,
    marginBottom: 20,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: "#4338CA",
    lineHeight: 18,
  },
  formGroup: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 14,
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
  formRow: {
    flexDirection: "row",
    gap: 12,
  },
  uploadSection: {
    marginBottom: 16,
  },
  uploadBox: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#D1D5DB",
    borderRadius: 12,
    padding: 24,
    alignItems: "center",
    gap: 8,
    backgroundColor: "#fff",
  },
  uploadContent: {
    alignItems: "center",
  },
  uploadHint: {
    marginTop: 4,
    fontSize: 12,
    color: "#6B7280",
  },
  uploadText: {
    fontSize: 14,
    color: "#6B7280",
  },
  submitButton: {
    backgroundColor: "#4F46E5",
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 8,
    marginBottom: 32,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
