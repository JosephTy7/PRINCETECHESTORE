"use client";

import { useAuth } from "@/contexts/auth-context";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { register } from "@/store/slices/authSlice";
import { Ionicons } from "@expo/vector-icons";
import { Link, router } from "expo-router";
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

export default function RegisterScreen() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const dispatch = useAppDispatch();
  const { loading: isLoading } = useAppSelector((s) => s.auth);
  const { register: contextRegister } = useAuth();

  const usernameValid = username.trim().length > 0 && !username.includes(" ");
  const emailValid = /^\S+@\S+\.\S+$/.test(email);
  const passwordLengthValid = password.length >= 6;
  const passwordHasLettersAndNumbers = /(?=.*[A-Za-z])(?=.*\d)/.test(password);
  const passwordValid = passwordLengthValid && passwordHasLettersAndNumbers;
  const passwordsMatch = password.length > 0 && password === confirmPassword;

  const handleRegister = async () => {
    if (
      !username ||
      !email ||
      !firstName ||
      !lastName ||
      !password ||
      !confirmPassword
    ) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    if (!passwordValid) {
      Alert.alert(
        "Error",
        "Password must be at least 6 characters and contain letters and numbers",
      );
      return;
    }

    try {
      // Register with API first
      await dispatch(
        register({
          username,
          email,
          first_name: firstName,
          last_name: lastName,
          password,
          password2: confirmPassword,
        }),
      ).unwrap();

      // Also register locally for context auth fallback
      try {
        await contextRegister({
          username,
          email,
          first_name: firstName,
          last_name: lastName,
          password,
          password2: confirmPassword,
        });
      } catch (contextError) {
        // Context registration failed, but API registration succeeded
        // This is not critical, user can still login with API
        console.warn("Context registration failed:", contextError);
      }

      router.replace("/(tabs)");
    } catch (err: any) {
      Alert.alert(
        "Registration Failed",
        err?.message || String(err) || "Please try again",
      );
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Sign up to start shopping</Text>

          <View style={styles.form}>
            <Text style={styles.instructions}>
              Please follow these steps when signing up:
            </Text>
            <View style={styles.instructionRow}>
              <Ionicons
                name={usernameValid ? "checkmark-circle" : "ellipse-outline"}
                size={18}
                color={usernameValid ? "#10B981" : "#BBB"}
              />
              <Text
                style={[
                  styles.instructionItem,
                  usernameValid && styles.instructionDone,
                ]}
              >
                Choose a unique username (no spaces)
              </Text>
            </View>
            <View style={styles.instructionRow}>
              <Ionicons
                name={emailValid ? "checkmark-circle" : "ellipse-outline"}
                size={18}
                color={emailValid ? "#10B981" : "#BBB"}
              />
              <Text
                style={[
                  styles.instructionItem,
                  emailValid && styles.instructionDone,
                ]}
              >
                Use a valid email
              </Text>
            </View>
            <View style={styles.instructionRow}>
              <Ionicons
                name={passwordValid ? "checkmark-circle" : "ellipse-outline"}
                size={18}
                color={passwordValid ? "#10B981" : "#BBB"}
              />
              <Text
                style={[
                  styles.instructionItem,
                  passwordValid && styles.instructionDone,
                ]}
              >
                Password: at least 8 characters with letters and numbers
              </Text>
            </View>
            <View style={styles.instructionRow}>
              <Ionicons
                name={passwordsMatch ? "checkmark-circle" : "ellipse-outline"}
                size={18}
                color={passwordsMatch ? "#10B981" : "#BBB"}
              />
              <Text
                style={[
                  styles.instructionItem,
                  passwordsMatch && styles.instructionDone,
                ]}
              >
                Passwords must match
              </Text>
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Username</Text>
              <TextInput
                style={styles.input}
                placeholder="Choose a username"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, styles.halfWidth]}>
                <Text style={styles.label}>First Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="First name"
                  value={firstName}
                  onChangeText={setFirstName}
                  autoComplete="name-given"
                />
              </View>

              <View style={[styles.inputGroup, styles.halfWidth]}>
                <Text style={styles.label}>Last Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Last name"
                  value={lastName}
                  onChangeText={setLastName}
                  autoComplete="name-family"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>
              <View style={styles.passwordRow}>
                <TextInput
                  key={showPassword ? "visible-password" : "hidden-password"}
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Create a password"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoComplete="password-new"
                  textContentType="newPassword"
                  autoCapitalize="none"
                  autoCorrect={false}
                  placeholderTextColor="#999"
                />
                <TouchableOpacity
                  style={styles.showButton}
                  onPress={() => setShowPassword((s) => !s)}
                >
                  <Ionicons
                    name={showPassword ? "eye" : "eye-off"}
                    size={20}
                    color="#666"
                  />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Confirm Password</Text>
              <View style={styles.passwordRow}>
                <TextInput
                  key={
                    showConfirmPassword ? "visible-confirm" : "hidden-confirm"
                  }
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  autoComplete="password-new"
                  textContentType="password"
                  autoCapitalize="none"
                  autoCorrect={false}
                  placeholderTextColor="#999"
                />
                <TouchableOpacity
                  style={styles.showButton}
                  onPress={() => setShowConfirmPassword((s) => !s)}
                >
                  <Ionicons
                    name={showConfirmPassword ? "eye" : "eye-off"}
                    size={20}
                    color="#666"
                  />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.button, isLoading && styles.buttonDisabled]}
              onPress={handleRegister}
              disabled={isLoading}
            >
              <Text style={styles.buttonText}>
                {isLoading ? "Creating account..." : "Sign Up"}
              </Text>
            </TouchableOpacity>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <Link href="/(auth)/login" asChild>
                <TouchableOpacity>
                  <Text style={styles.link}>Sign In</Text>
                </TouchableOpacity>
              </Link>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: "flex-start",
    paddingBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    marginBottom: 32,
  },
  form: {
    gap: 16,
  },
  row: {
    flexDirection: "row",
    gap: 12,
    flexWrap: "wrap",
  },
  halfWidth: {
    flex: 1,
  },
  inputGroup: {
    gap: 8,
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#fff",
  },
  button: {
    backgroundColor: "#000",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 16,
  },
  footerText: {
    fontSize: 14,
    color: "#666",
  },
  link: {
    fontSize: 14,
    color: "#000",
    fontWeight: "600",
  },
  instructions: {
    fontSize: 13,
    color: "#444",
    marginBottom: 4,
  },
  instructionItem: {
    fontSize: 13,
    color: "#555",
    marginLeft: 6,
  },
  instructionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  instructionDone: {
    color: "#10B981",
  },
  passwordRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  showButton: {
    padding: 8,
    justifyContent: "center",
    alignItems: "center",
  },
});
