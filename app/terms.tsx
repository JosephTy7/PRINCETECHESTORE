"use client";

import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TermsScreen() {
  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Terms & Conditions</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.heading}>
          Prince Tech Innovations – Return & Warranty Policy
        </Text>
        <Text style={styles.subheading}>Effective Date: 01 Febuary 2026</Text>
        <Text style={styles.subheading}>Acceptance of Terms</Text>
        <Text style={styles.paragraph}>
          By purchasing a product from Prince Tech Innovations, you acknowledge
          and agree to the terms and conditions of this Return & Warranty
          Policy, as well as any other terms provided at the time of sale.
        </Text>
        <Text style={styles.subheading}>1. Limited Warranty Coverage</Text>
        <Text style={styles.paragraph}>
          All computers sold by Prince Tech Innovations are covered by a limited
          hardware warranty for a period of three (3) months from the original
          date of purchase. This warranty covers defects in materials and
          workmanship under normal use.
        </Text>
        <Text style={styles.subheading}>
          2. Return & Repair Process During Warranty Period
        </Text>
        <Text style={styles.paragraph}>
          If your computer exhibits a covered defect within the 3-month warranty
          period, please contact us immediately to initiate a Return Merchandise
          Authorization (RMA). We will provide instructions for return or
          repair.
        </Text>
        <Text style={styles.paragraph}>
          <Text style={styles.subheading}>
            • Approved Warranty Returns/Repairs:
          </Text>
          We will, at our discretion, repair or replace the defective unit or
          component at no charge for parts and labor.
        </Text>
        <Text style={styles.paragraph}>
          <Text style={styles.subheading}>• Shipping:</Text> The customer is
          responsible for the cost of shipping the product to us for warranty
          service. We will cover the cost of return shipping to the customer for
          covered repairs.
        </Text>
        <Text style={styles.paragraph}>
          <Text style={styles.subheading}>• Proof of Purchase:</Text> A valid
          sales receipt or invoice from Prince Tech Innovations is required for
          all warranty service.
        </Text>
        <Text style={styles.subheading}>
          3. Conditions That Void Warranty & Return Eligibility
        </Text>
        <Text style={styles.paragraph}>
          This warranty and any return rights are immediately void if the
          product defect or issue is caused by, or results from:
        </Text>
        <Text style={styles.paragraph}>
          <Text style={styles.subheading}>• Accidental Damage or Misuse:</Text>
          Including, but not limited to, liquid/spill damage, cracks, or
          physical impact damage.
        </Text>
        <Text style={styles.paragraph}>
          <Text style={styles.subheading}>
            • Unauthorized Modification or Tampering:
          </Text>{" "}
          Opening the casing, modifying or removing components, or any attempt
          at repair by unauthorized personnel. The presence of broken or missing
          security seals will be considered evidence of tampering.
        </Text>
        <Text style={styles.paragraph}>
          <Text style={styles.subheading}>
            • Use with Non-Compatible Hardware or Software.
          </Text>{" "}
          Damage from power surges, use of improper power sources, negligence,
          fire, or other external causes.
        </Text>
        <Text style={styles.subheading}>4. Non-Warranty Repairs</Text>
        <Text style={styles.paragraph}>
          Issues not covered under this warranty (including those listed in
          Section 3) may be eligible for out-of-warranty repair at the customer
          z expense, subject to an evaluation and estimate provided by Prince
          Tech Innovations.
        </Text>
        <Text style={styles.subheading}>
          5. General Return Policy (Non-Defective Items)
        </Text>
        <Text style={styles.paragraph}>
          We do not accept returns or exchanges for non-defective items based on
          customer preference or compatibility issues. All sales of
          non-defective, as-described products are final. We encourage customers
          to ask all questions prior to purchase.
        </Text>
        <Text style={styles.subheading}>Contact</Text>
        <Text style={styles.paragraph}>
          For all warranty and service inquiries: Prince Tech Innovations Email:
          princetechinnovationltd@gmail.com Phone:+260 77 162 58 44
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f8f8" },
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
  headerTitle: { fontSize: 20, fontWeight: "bold", color: "#000" },
  content: { padding: 16 },
  heading: { fontSize: 18, fontWeight: "bold", marginBottom: 8 },
  subheading: { fontSize: 15, fontWeight: "600", marginTop: 12 },
  paragraph: { fontSize: 14, color: "#666", lineHeight: 20 },
});
