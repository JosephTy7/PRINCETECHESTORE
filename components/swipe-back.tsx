"use client";

import { router } from "expo-router";
import { useCallback, useRef } from "react";
import {
  Animated,
  Dimensions,
  PanResponder,
  StyleSheet,
  View,
} from "react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const EDGE_THRESHOLD = 20;
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.35;
const MAX_TRANSLATE = SCREEN_WIDTH * 0.45;

interface SwipeBackProps {
  children: React.ReactNode;
  enabled?: boolean;
  onBack?: () => void;
}

export function SwipeBackView({
  children,
  enabled = true,
  onBack,
}: SwipeBackProps) {
  const translateX = useRef(new Animated.Value(0)).current;
  const isDragging = useRef(false);

  const snapBack = useCallback(() => {
    Animated.spring(translateX, {
      toValue: 0,
      damping: 24,
      stiffness: 250,
      useNativeDriver: true,
    }).start();
  }, [translateX]);

  const commitBack = useCallback(() => {
    Animated.timing(translateX, {
      toValue: SCREEN_WIDTH,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      if (onBack) onBack();
      else if (router.canGoBack()) router.back();
    });
  }, [translateX, onBack]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: (_, gesture) => {
        return enabled && gesture.dx > 0 && gesture.x0 <= EDGE_THRESHOLD;
      },
      onMoveShouldSetPanResponder: (_, gesture) => {
        return (
          enabled &&
          gesture.dx > 10 &&
          Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.5 &&
          gesture.x0 <= EDGE_THRESHOLD
        );
      },
      onPanResponderGrant: () => {
        isDragging.current = true;
        translateX.setOffset(0);
      },
      onPanResponderMove: (_, gesture) => {
        if (!isDragging.current) return;
        const clamped = Math.min(Math.max(gesture.dx, 0), MAX_TRANSLATE);
        translateX.setValue(clamped);
      },
      onPanResponderRelease: (_, gesture) => {
        isDragging.current = false;
        translateX.flattenOffset();
        if (gesture.dx > SWIPE_THRESHOLD || gesture.vx > 0.5) {
          commitBack();
        } else {
          snapBack();
        }
      },
      onPanResponderTerminate: () => {
        isDragging.current = false;
        snapBack();
      },
    }),
  ).current;

  // Reset on mount
  translateX.setValue(0);

  return (
    <View style={StyleSheet.absoluteFill} {...panResponder.panHandlers}>
      <Animated.View
        style={[
          styles.content,
          { transform: [{ translateX }] },
        ]}
      >
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
});
