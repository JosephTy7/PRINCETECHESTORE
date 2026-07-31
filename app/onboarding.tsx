"use client"

import AsyncStorage from "@react-native-async-storage/async-storage"
import { useRouter } from "expo-router"
import { useRef, useState } from "react"
import { Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import Animated, {
  Extrapolate,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated"

const { width } = Dimensions.get("window")

const ONBOARDING_KEY = "@ecommerce_onboarding_complete"

const slides = [
  {
    id: "1",
    title: "Discover Amazing Products",
    description: "Browse thousands of quality products from trusted sellers at great prices",
    image: require("../assets/images/1.jpg"),
    backgroundColor: "#4F46E5",
  },
  {
    id: "2",
    title: "Easy & Secure Checkout",
    description: "Multiple payment options including mobile money and cash on delivery",
    image: require("../assets/images/Check-Out.jpg"),
    backgroundColor: "#4F46E5",
  },
  {
    id: "3",
    title: "Track Your Orders",
    description: "Real-time order tracking from confirmation to delivery at your doorstep",
    image: require("../assets/images/order-track.webp"),
    backgroundColor: "#4F46E5",
  },
  {
    id: "4",
    title: "24/7 Customer Support",
    description: "Get instant help via WhatsApp or our support center anytime you need",
   image: require("../assets/images/customers.jpg"),
   backgroundColor: "#4F46E5",
  },
]

export default function OnboardingScreen() {
  const router = useRouter()
  const scrollX = useSharedValue(0)
  const flatListRef = useRef<any>(null)
  const [currentIndex, setCurrentIndex] = useState(0)

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x
    },
  })

  const handleSkip = async () => {
    await AsyncStorage.setItem(ONBOARDING_KEY, "true")
    router.replace("/(tabs)")
  }

  const handleNext = async () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({
        index: currentIndex + 1,
        animated: true,
      })
      setCurrentIndex(currentIndex + 1)
    } else {
      await AsyncStorage.setItem(ONBOARDING_KEY, "true")
      router.replace("/(tabs)")
    }
  }
  
  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index || 0)
    }
  }).current

  const dotStyles = slides.map((_, index) => {
    const inputRange = [(index - 1) * width, index * width, (index + 1) * width]
    const dotWidth = interpolate(scrollX.value, inputRange, [8, 24, 8], Extrapolate.CLAMP)
    const opacity = interpolate(scrollX.value, inputRange, [0.3, 1, 0.3], Extrapolate.CLAMP)

    return {
      width: dotWidth,
      opacity,
    }
  })

  return (
    <View style={styles.container}>
      <Animated.FlatList
        ref={flatListRef}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => <SlideItem item={item} index={index} scrollX={scrollX} />}
      />

      <View style={styles.footer}>
        <View style={styles.pagination}>
          {slides.map((_, index) => (
            <Animated.View key={index} style={[styles.dot, dotStyles[index]]} />
          ))}
        </View>

        <View style={styles.buttons}>
          {currentIndex < slides.length - 1 && (
            <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
              <Text style={styles.skipText}>Skip</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            onPress={handleNext}
            style={[styles.nextButton, currentIndex === slides.length - 1 && styles.getStartedButton]}
          >
            <Text style={styles.nextText}>{currentIndex === slides.length - 1 ? "Get Started" : "Next"}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  )
}

function SlideItem({ item, index, scrollX }: any) {
  const animatedStyle = useAnimatedStyle(() => {
    const inputRange = [(index - 1) * width, index * width, (index + 1) * width]

    const scale = interpolate(scrollX.value, inputRange, [0.8, 1, 0.8], Extrapolate.CLAMP)

    const opacity = interpolate(scrollX.value, inputRange, [0.5, 1, 0.5], Extrapolate.CLAMP)

    return {
      transform: [{ scale }],
      opacity,
    }
  })

  return (
    <View style={[styles.slide, { backgroundColor: item.backgroundColor }]}> 
      <Animated.View style={[styles.imageContainer, animatedStyle]}>
        <Image
          source={typeof item.image === "string" ? { uri: item.image } : item.image}
          style={styles.image}
          resizeMode="cover"
        />
      </Animated.View>

      <View style={styles.content}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.description}>{item.description}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  slide: {
    width,
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  imageContainer: {
    width: width * 0.7,
    height: width * 0.7,
    marginBottom: 40,
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  content: {
    alignItems: "center",
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.9)",
    textAlign: "center",
    lineHeight: 24,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 30,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    backgroundColor: "#fff",
    marginHorizontal: 4,
  },
  buttons: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  skipButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  skipText: {
    fontSize: 16,
    color: "#fff",
    fontWeight: "600",
  },
  nextButton: {
    backgroundColor: "#fff",
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 25,
    minWidth: 120,
    alignItems: "center",
  },
  getStartedButton: {
    flex: 1,
    marginLeft: 16,
  },
  nextText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#4F46E5",
  },
})
