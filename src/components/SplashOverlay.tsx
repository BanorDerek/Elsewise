// SplashOverlay.tsx
//
// The native splash screen (logo on near-black) disappears the moment React
// Native draws its first frame. This overlay draws the exact same picture in
// the same place, holds it for a beat, then fades it away, so the app opens
// with a smooth fade instead of a sudden jump to the home screen.

import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet } from 'react-native';

const BRAND_BACKGROUND = '#0B0F14';
const HOLD_MS = 500;
const FADE_MS = 450;

export default function SplashOverlay() {
  const opacity = useRef(new Animated.Value(1)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const [done, setDone] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let animation: Animated.CompositeAnimation | undefined;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then(reduceMotion => {
        if (cancelled) return;
        const fade = Animated.timing(opacity, {
          toValue: 0,
          duration: reduceMotion ? 150 : FADE_MS,
          delay: reduceMotion ? 0 : HOLD_MS,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        });
        const grow = Animated.timing(scale, {
          toValue: reduceMotion ? 1 : 1.08,
          duration: FADE_MS,
          delay: reduceMotion ? 0 : HOLD_MS,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        });
        animation = Animated.parallel([fade, grow]);
        animation.start(() => {
          if (!cancelled) setDone(true);
        });
      });
    return () => {
      cancelled = true;
      animation?.stop();
    };
  }, [opacity, scale]);

  if (done) return null;

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.overlay, { opacity }]}
    >
      <Animated.Image
        source={require('../../assets/brand/splash-logo.png')}
        style={[styles.logo, { transform: [{ scale }] }]}
        resizeMode="contain"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: BRAND_BACKGROUND,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
    elevation: 100,
  },
  logo: { width: 400, height: 400 },
});
