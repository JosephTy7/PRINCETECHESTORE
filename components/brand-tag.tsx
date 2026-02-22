import { StyleSheet, Text, TouchableOpacity } from "react-native";

interface BrandTagProps {
  name: string;
  onPress: (name: string) => void;
}

export function BrandTag({ name, onPress }: BrandTagProps) {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress(name)}
      activeOpacity={0.7}
    >
      <Text style={styles.text}>{name}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    marginRight: 12,
    marginBottom: 8,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#1a1a1a",
    paddingHorizontal: 16,
    paddingVertical: 12,
    minWidth: 90,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
  },
  text: {
    fontSize: 13,
    fontWeight: "600",
    color: "#ffffff",
    textAlign: "center",
    letterSpacing: 0.3,
  },
});
