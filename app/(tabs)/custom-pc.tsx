"use client";

import { SharedHeader } from "@/components/shared-header";
import { toast } from "@/components/ui/use-toast";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useState } from "react";
import {
    Alert,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CustomPCBuilder() {
  const handleNotify = () => {
    setShowInput(true);
  };

  const [showInput, setShowInput] = useState(false);
  const [email, setEmail] = useState("");

  const submitEmail = async () => {
    const re = /^\S+@\S+\.\S+$/;
    if (!re.test(email)) {
      Alert.alert("Invalid", "Please enter a valid email address");
      return;
    }

    try {
      const raw = await AsyncStorage.getItem("@notify_emails");
      const list = raw ? JSON.parse(raw) : [];
      list.push({ email, date: Date.now() });
      await AsyncStorage.setItem("@notify_emails", JSON.stringify(list));
      setEmail("");
      setShowInput(false);
      try {
        toast({
          title: "Thanks!",
          description: "You will be notified when the builder is live.",
        });
      } catch {
        // fallback; toast failed silently
      }
      Alert.alert(
        "Thanks!",
        "You'll be notified when the custom PC builder goes live.",
      );
    } catch {
      Alert.alert("Error", "Failed to save your email");
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <SharedHeader
        title="Build Your PC"
        showSearch={false}
        showSearchIcon={false}
        headerColor="#4F46E5"
      />

      <View style={styles.content}>
        <Ionicons name="construct" size={72} color="#FF6B6B" />
        <Text style={styles.title}>Custom PC Builder — Coming Soon</Text>
        <Text style={styles.subtitle}>
          We&apos;re working on an intuitive custom PC builder. Check back soon
          or tap Notify Me to get an update.
        </Text>

        {showInput ? (
          <View style={{ width: "100%", marginTop: 16 }}>
            <TextInput
              placeholder="your@email.com"
              value={email}
              onChangeText={setEmail}
              style={styles.input}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity style={styles.notifyButton} onPress={submitEmail}>
              <Text style={styles.notifyButtonText}>Submit</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={styles.notifyButton} onPress={handleNotify}>
            <Text style={styles.notifyButtonText}>Notify Me</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 12,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#007bff",
    marginTop: 12,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: "#000",
    textAlign: "center",
    marginTop: 8,
  },
  notifyButton: {
    marginTop: 20,
    backgroundColor: "#007bff",
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 12,
  },
  notifyButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  input: {
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#007bff",
    marginBottom: 12,
  },
});
