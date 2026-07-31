import * as Haptics from 'expo-haptics'
import React, { useRef } from 'react'
import { Animated, Pressable, PressableProps, StyleProp, ViewStyle } from 'react-native'

interface Props extends PressableProps {
  children: React.ReactNode
  scaleTo?: number
  style?: StyleProp<ViewStyle>
  duration?: number
}

export function PressableScale({ children, scaleTo = 0.985, onPressIn, onPressOut, duration = 120, style, ...rest }: Props) {
  const scale = useRef(new Animated.Value(1)).current

  const handlePressIn = (e: any) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    Animated.timing(scale, { toValue: scaleTo, duration, useNativeDriver: true }).start()
    onPressIn?.(e)
  }

  const handlePressOut = (e: any) => {
    Animated.timing(scale, { toValue: 1, duration: duration * 1.2, useNativeDriver: true }).start()
    onPressOut?.(e)
  }

  return (
    <Pressable onPressIn={handlePressIn} onPressOut={handlePressOut} {...rest}>
      <Animated.View style={[{ transform: [{ scale }] }, style]}>{children}</Animated.View>
    </Pressable>
  )
}

export default PressableScale
