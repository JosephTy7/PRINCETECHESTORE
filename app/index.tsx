"use client"

import { useEffect, useState } from "react"
import { router } from "expo-router"
import { View, ActivityIndicator, StyleSheet } from "react-native"
import AsyncStorage from "@react-native-async-storage/async-storage"

const ONBOARDING_KEY = "@ecommerce_onboarding_complete"

export default function Index() {
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    checkOnboardingStatus()
  }, [])

  const checkOnboardingStatus = async () => {
    try {
      const onboardingComplete = await AsyncStorage.getItem(ONBOARDING_KEY)

      if (!onboardingComplete) {
        router.replace("/onboarding")
      } else {
        router.replace("/(tabs)")
      }
    } catch (error) {
      console.error("Error checking onboarding status:", error)
      router.replace("/(tabs)")
    } finally {
      setIsChecking(false)
    }
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#4F46E5" />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
})
