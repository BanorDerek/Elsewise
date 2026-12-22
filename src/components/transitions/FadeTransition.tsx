// src/components/transitions/FadeTransition.tsx
//
// Simple fade transition - works for any genre
// Perfect for drama, romance, or any story that needs a clean opening

import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, Dimensions, Easing } from 'react-native';
import { Text } from '../ui/Text';
import { APP_NAME } from '../../brand';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

type Props = {
  onComplete: () => void;
  duration?: number;
  colors?: { primary: string; secondary: string; accent: string };
  title?: string;
  subtitle?: string;
};

export const FadeTransition: React.FC<Props> = ({
  onComplete,
  duration = 2000,
  colors = { primary: '#C9A66B', secondary: '#F4E7D8', accent: '#E8C84A' },
  title = APP_NAME,
  subtitle = 'A New Chapter Begins',
}) => {
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const titleScale = useRef(new Animated.Value(0.8)).current;
  const subtitleFade = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let cancelled = false;
    let fadeOut: Animated.CompositeAnimation | null = null;
    // Run the fade in sequence
    const fadeIn = Animated.sequence([
      // Fade in the background
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
        easing: Easing.ease,
      }),
      // Scale up the title with glow
      Animated.parallel([
        Animated.timing(titleScale, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
          easing: Easing.back(1.70158),
        }),
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
          easing: Easing.ease,
        }),
      ]),
      // Fade in the subtitle
      Animated.timing(subtitleFade, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
        easing: Easing.ease,
      }),
      // Hold for a moment
      Animated.delay(500),
    ]);
    fadeIn.start(({ finished }) => {
      if (cancelled || !finished) return;
      // Fade out and complete
      fadeOut = Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
        easing: Easing.ease,
      });
      fadeOut.start(({ finished: done }) => {
        if (!cancelled && done) onComplete();
      });
    });
    // Stop cleanly if the screen closes mid-transition.
    return () => {
      cancelled = true;
      fadeIn.stop();
      fadeOut?.stop();
    };
  }, [duration, onComplete]);

  // Glow effect interpolation
  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0.15, 0.3],
  });

  const glowScale = glowAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.8, 1.2, 1.5],
  });

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
        },
      ]}
    >
      {/* Background overlay with color */}
      <View style={[styles.background, { backgroundColor: '#0F0B14' }]} />

      {/* Animated glow effect */}
      <Animated.View
        style={[
          styles.glow,
          {
            opacity: glowOpacity,
            transform: [{ scale: glowScale }],
            backgroundColor: colors.primary,
          },
        ]}
      />

      {/* Title with scale animation */}
      <Animated.Text
        style={[
          styles.titleText,
          {
            transform: [{ scale: titleScale }],
            color: colors.primary,
            textShadowColor: colors.primary,
          },
        ]}
      >
        {title}
      </Animated.Text>

      {/* Subtitle with fade animation */}
      <Animated.Text
        style={[
          styles.subtitleText,
          {
            opacity: subtitleFade,
            color: colors.secondary,
          },
        ]}
      >
        {subtitle}
      </Animated.Text>

      {/* Decorative line */}
      <Animated.View
        style={[
          styles.decorativeLine,
          {
            opacity: subtitleFade,
            backgroundColor: colors.primary,
          },
        ]}
      />

      {/* Small decorative dots */}
      <Animated.View
        style={[
          styles.dotsContainer,
          {
            opacity: subtitleFade,
          },
        ]}
      >
        <View style={[styles.dot, { backgroundColor: colors.primary }]} />
        <View style={[styles.dot, { backgroundColor: colors.accent }]} />
        <View style={[styles.dot, { backgroundColor: colors.primary }]} />
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  glow: {
    position: 'absolute',
    width: SCREEN_WIDTH * 0.6,
    height: SCREEN_WIDTH * 0.6,
    borderRadius: SCREEN_WIDTH * 0.3,
    opacity: 0.1,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 60,
  },
  titleText: {
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: 2,
    textAlign: 'center',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
    marginBottom: 8,
    zIndex: 10,
  },
  subtitleText: {
    fontSize: 14,
    fontWeight: '400',
    letterSpacing: 4,
    textAlign: 'center',
    opacity: 0.7,
    marginTop: 4,
    zIndex: 10,
  },
  decorativeLine: {
    width: 60,
    height: 2,
    marginTop: 16,
    borderRadius: 1,
    zIndex: 10,
  },
  dotsContainer: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 8,
    zIndex: 10,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    opacity: 0.6,
  },
});