import { StyleSheet, Text, TouchableOpacity } from "react-native";

interface SuggestionTagProps {
  id: string;
  name: string;
  icon: string;
  onPress: (name: string) => void;
  variant?: "component" | "accessory";
}

export function SuggestionTag({ name, onPress }: SuggestionTagProps) {
  return (
    <TouchableOpacity style={styles.tag} onPress={() => onPress(name)}>
      <Text style={styles.text}>{name}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  tag: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    height: 30,
  },
  text: {
    fontSize: 12,
    fontWeight: "700",
    color: "#111827",
  },
});
