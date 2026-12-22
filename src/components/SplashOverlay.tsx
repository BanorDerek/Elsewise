// SplashOverlay.tsx
//
// The native splash screen (logo on near-black) disappears the moment React
// Native draws its first frame. This overlay draws the exact same picture in
// the same place, holds it (about four seconds from launch, with the logo
// breathing gently), then fades it away into the app.
// Tap anywhere to skip it. With a screen reader or Reduce Motion on it
// leaves straight away, so nobody waits on a picture they can't use.

import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
} from 'react-native';

const BRAND_BACKGROUND = '#0B0F14';
const HOLD_MS = 3300;
const FADE_MS = 700;
const SKIP_FADE_MS = 250;

export default function SplashOverlay() {
  const opacity = useRef(new Animated.Value(1)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const [done, setDone] = useState(false);
  const running = useRef<Animated.CompositeAnimation | undefined>(undefined);
  const leaving = useRef(false);
  const cancelled = useRef(false);

  const leave = (fadeMs: number, delayMs = 0) => {
    running.current?.stop();
    const fade = Animated.timing(opacity, {
      toValue: 0,
      duration: fadeMs,
      delay: delayMs,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    });
    running.current = fade;
    fade.start(({ finished }) => {
      if (finished && !cancelled.current) setDone(true);
    });
  };

  useEffect(() => {
    cancelled.current = false;
    Promise.all([
      AccessibilityInfo.isReduceMotionEnabled().catch(() => false),
      AccessibilityInfo.isScreenReaderEnabled().catch(() => false),
    ]).then(([reduceMotion, screenReader]) => {
      if (cancelled.current || leaving.current) return;
      if (reduceMotion || screenReader) {
        leaving.current = true;
        leave(150);
        return;
      }
      // Breathe slowly while the logo is on screen, then fade out.
      const breathe = Animated.timing(scale, {
        toValue: 1.04,
        duration: HOLD_MS + FADE_MS,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      });
      const fade = Animated.timing(opacity, {
        toValue: 0,
        duration: FADE_MS,
        delay: HOLD_MS,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      });
      running.current = Animated.parallel([breathe, fade]);
      running.current.start(({ finished }) => {
        if (finished && !cancelled.current) setDone(true);
      });
    });
    return () => {
      cancelled.current = true;
      running.current?.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (done) return null;

  const skip = () => {
    if (leaving.current) return;
    leaving.current = true;
    leave(SKIP_FADE_MS);
  };

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.overlay, { opacity }]}
    >
      <Pressable style={styles.fill} onPress={skip}>
        <Animated.Image
          source={require('../../assets/brand/splash-logo.png')}
          style={[styles.logo, { transform: [{ scale }] }]}
          resizeMode="contain"
        />
      </Pressable>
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
    zIndex: 100,
    elevation: 100,
  },
  fill: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 400, height: 400 },
});
