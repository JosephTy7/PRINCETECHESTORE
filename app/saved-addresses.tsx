"use client";

import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const SAVED_ADDRESSES = [
  {
    id: 1,
    label: "Home",
    name: "John Doe",
    phone: "+260 97 1234 567",
    address: "Plot 123, Kabulonga, Lusaka",
    city: "Lusaka",
    postalCode: "10101",
    isDefault: true,
  },
  {
    id: 2,
    label: "Work",
    name: "John Doe",
    phone: "+260 97 1234 567",
    address: "Office Building, Cairo Road, Lusaka",
    city: "Lusaka",
    postalCode: "10102",
    isDefault: false,
  },
  {
    id: 3,
    label: "Parents",
    name: "Jane Doe",
    phone: "+260 96 5678 901",
    address: "House 456, Rhodes Park, Kitwe",
    city: "Kitwe",
    postalCode: "28601",
    isDefault: false,
  },
];

export default function SavedAddressesScreen() {
  const handleAddAddress = () => {
    Alert.alert("Add New Address", "Feature coming soon", [
      {
        text: "Cancel",
        style: "cancel",
      },
    ]);
  };

  const handleEditAddress = (id: number) => {
    Alert.alert("Address Options", "Select an action", [
      {
        text: "Edit",
        onPress: () => Alert.alert("Info", "Edit feature coming soon"),
      },
      {
        text: "Set as Default",
        onPress: () => Alert.alert("Success", "Default address updated"),
      },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => Alert.alert("Deleted", "Address has been removed"),
      },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Saved Addresses</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={styles.addAddressButton}
          onPress={handleAddAddress}
        >
          <Ionicons name="add-circle" size={24} color="#fff" />
          <Text style={styles.addAddressText}>Add New Address</Text>
        </TouchableOpacity>

        {/* Saved Addresses */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Addresses</Text>

          {SAVED_ADDRESSES.map((addr) => (
            <TouchableOpacity
              key={addr.id}
              style={styles.addressCard}
              onPress={() => handleEditAddress(addr.id)}
            >
              <View style={styles.addressHeader}>
                <View style={styles.labelBadge}>
                  <Text style={styles.labelText}>{addr.label}</Text>
                </View>
                {addr.isDefault && (
                  <View style={styles.defaultBadge}>
                    <Ionicons
                      name="checkmark-circle"
                      size={16}
                      color="#4CAF50"
                    />
                    <Text style={styles.defaultText}>Default</Text>
                  </View>
                )}
              </View>

              <Text style={styles.addressName}>{addr.name}</Text>
              <Text style={styles.addressPhone}>{addr.phone}</Text>
              <Text style={styles.addressLine}>{addr.address}</Text>
              <Text style={styles.addressLine}>
                {addr.city}, {addr.postalCode}
              </Text>

              <TouchableOpacity
                style={styles.editButton}
                onPress={() => handleEditAddress(addr.id)}
              >
                <Ionicons name="pencil" size={16} color="#2196F3" />
                <Text style={styles.editButtonText}>Edit</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </View>

        {/* Delivery Instructions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Delivery Information</Text>

          <View style={styles.infoItem}>
            <Ionicons name="information-circle" size={20} color="#FF9800" />
            <Text style={styles.infoText}>
              Make sure your address is accurate to avoid delivery delays
            </Text>
          </View>

          <View style={styles.infoItem}>
            <Ionicons name="location" size={20} color="#2196F3" />
            <Text style={styles.infoText}>
              Delivery is available in all major cities across Zambia
            </Text>
          </View>

          <View style={styles.infoItem}>
            <Ionicons name="time" size={20} color="#4CAF50" />
            <Text style={styles.infoText}>
              Standard delivery takes 2-5 business days
            </Text>
          </View>
        </View>

        {/* Address Format Guide */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Address Tips</Text>
          <Text style={styles.tipsText}>
            • Include house/apartment number{"\n"}• Specify street name clearly
            {"\n"}• Add landmark if available{"\n"}• Provide a working phone
            number{"\n"}• Include postal code for faster delivery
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
  addAddressButton: {
    flexDirection: "row",
    alignItems: "center",
    margin: 16,
    padding: 16,
    backgroundColor: "#2196F3",
    borderRadius: 12,
    justifyContent: "center",
    gap: 8,
  },
  addAddressText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
  section: {
    backgroundColor: "#fff",
    padding: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 16,
  },
  addressCard: {
    padding: 16,
    backgroundColor: "#f8f8f8",
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#2196F3",
  },
  addressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  labelBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: "#2196F3",
    borderRadius: 20,
  },
  labelText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#fff",
  },
  defaultBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: "#f0f0f0",
    borderRadius: 12,
  },
  defaultText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#4CAF50",
  },
  addressName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#000",
    marginBottom: 4,
  },
  addressPhone: {
    fontSize: 13,
    color: "#666",
    marginBottom: 8,
  },
  addressLine: {
    fontSize: 13,
    color: "#666",
    marginBottom: 2,
    lineHeight: 18,
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
    gap: 6,
  },
  editButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#2196F3",
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 16,
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: "#666",
    lineHeight: 18,
  },
  tipsText: {
    fontSize: 13,
    color: "#666",
    lineHeight: 22,
  },
});
