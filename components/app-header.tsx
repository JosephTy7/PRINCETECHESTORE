"use client";

import { useAppDrawer } from "@/components/app-drawer";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface AppHeaderProps {
  showSearch?: boolean;
  searchQuery?: string;
  onSearchChange?: (text: string) => void;
  categories?: string[];
  activeFilter?: string;
  onFilterChange?: (cat: string) => void;
  showMenu?: boolean;
}

export function AppHeader({
  showSearch,
  searchQuery,
  onSearchChange,
  categories,
  activeFilter,
  onFilterChange,
  showMenu = true,
}: AppHeaderProps) {
  const { open: openDrawer } = useAppDrawer();
  const [localSearch, setLocalSearch] = useState("");

  const searchValue = searchQuery !== undefined ? searchQuery : localSearch;
  const handleSearchChange = onSearchChange || setLocalSearch;

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <TouchableOpacity
          onPress={() => router.replace("/(tabs)")}
          style={styles.logoBtn}
        >
          <Image
            source={require("../assets/images/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </TouchableOpacity>

        {showSearch && (
          <View style={styles.searchRow}>
            <Ionicons name="search" size={17} color="#9CA3AF" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search Gaming PCs, GPUs, Monitors..."
              placeholderTextColor="#9CA3AF"
              value={searchValue}
              onChangeText={handleSearchChange}
              returnKeyType="search"
            />
            {searchValue.length > 0 && (
              <TouchableOpacity onPress={() => handleSearchChange("")}>
                <Ionicons name="close-circle" size={17} color="#9CA3AF" />
              </TouchableOpacity>
            )}
            <TouchableOpacity style={{ padding: 2 }}>
              <Ionicons name="mic-outline" size={17} color="#6B7280" />
            </TouchableOpacity>
          </View>
        )}

        {showMenu && (
          <TouchableOpacity onPress={openDrawer} style={styles.iconBtn}>
            <Ionicons name="menu-outline" size={24} color="#1a1a1a" />
          </TouchableOpacity>
        )}
      </View>

      {categories && categories.length > 0 && onFilterChange && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.catScroll}
        >
          {categories.map((cat) => {
            const active = activeFilter === cat;
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => onFilterChange(cat)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text
                  style={[styles.chipText, active && styles.chipTextActive]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFFFF",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
  },
  logoBtn: {
    paddingVertical: 4,
  },
  logo: {
    width: 32,
    height: 32,
  },
  searchRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8F9FA",
    borderRadius: 22,
    paddingHorizontal: 12,
    height: 38,
    gap: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: "#111827",
    paddingVertical: 0,
  },
  iconBtn: {
    padding: 4,
  },
  catScroll: {
    paddingHorizontal: 16,
    gap: 6,
    paddingTop: 10,
    paddingBottom: 14,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
  },
  chipActive: {},
  chipText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
  },
  chipTextActive: {
    color: "rgb(11, 119, 176)",
  },
});
