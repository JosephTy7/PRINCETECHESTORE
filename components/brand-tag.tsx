import { Image, StyleSheet, Text, TouchableOpacity } from "react-native";

interface BrandTagProps {
  name: string;
  onPress: (name: string) => void;
}

const LOGOS: Record<string, any> = {
  HP: require("../assets/images/hp.png"),
  Lenovo: require("../assets/images/lenovo.png"),
  Dell: require("../assets/images/dell.png"),
  ASUS: require("../assets/images/asus.png"),
  Acer: require("../assets/images/acer.png"),
};

export function BrandTag({ name, onPress }: BrandTagProps) {
  const logo = LOGOS[name];

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress(name)}
      activeOpacity={0.7}
    >
      {logo ? (
        <Image source={logo} style={styles.logo} resizeMode="contain" />
      ) : (
        <Text style={styles.fallback}>{name.charAt(0)}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginRight: 20,
    width: 48,
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 6,
  },
  fallback: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgb(29, 178, 192)",
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
    lineHeight: 48,
    overflow: "hidden",
  },
});
