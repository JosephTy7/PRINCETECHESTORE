"use client"

import { logger } from "@/lib/logger"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { router } from "expo-router"
import { useEffect, useState } from "react"
import { ActivityIndicator, StyleSheet, View } from "react-native"

const ONBOARDING_KEY = "@ecommerce_onboarding_complete"

export default function Index() {
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      checkOnboardingStatus()
    }, 100)
    return () => clearTimeout(timer)
  }, [])

  const checkOnboardingStatus = async () => {
    try {
      const onboardingComplete = await AsyncStorage.getItem(ONBOARDING_KEY)

      if (!onboardingComplete) {
        router.push("/onboarding")
      } else {
        router.push("/(tabs)")
      }
    } catch (error) {
      logger.error("Error checking onboarding status:", error)
      router.push("/(tabs)")
    } finally {
      setIsChecking(false)
    }
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="rgb(29, 178, 192)" />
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
