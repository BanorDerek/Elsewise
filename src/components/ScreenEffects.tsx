// src/components/ScreenEffects.tsx
// Full-screen beat effects (flash, glitch, shake, pulse, fade) for the story screen.
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';

// ============ EFFECT COMPONENTS ============
const FlashEffect: React.FC<{ active: boolean }> = ({ active }) => {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (active) {
      opacity.setValue(1);
      Animated.timing(opacity, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
        easing: Easing.ease,
      }).start();
    }
  }, [active]);

  if (!active) return null;

  return (
    <Animated.View
      style={[
        styles.effectOverlay,
        {
          backgroundColor: 'rgba(255, 255, 255, 0.6)',
          opacity,
        },
      ]}
    />
  );
};

const GlitchEffect: React.FC<{ active: boolean }> = ({ active }) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (active) {
      opacity.setValue(1);
      
      const glitchSequence = Animated.sequence([
        Animated.parallel([
          Animated.timing(translateX, {
            toValue: 12,
            duration: 40,
            useNativeDriver: true,
          }),
          Animated.timing(translateY, {
            toValue: -6,
            duration: 40,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(translateX, {
            toValue: -10,
            duration: 40,
            useNativeDriver: true,
          }),
          Animated.timing(translateY, {
            toValue: 4,
            duration: 40,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(translateX, {
            toValue: 6,
            duration: 40,
            useNativeDriver: true,
          }),
          Animated.timing(translateY, {
            toValue: -3,
            duration: 40,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(translateX, {
            toValue: -4,
            duration: 40,
            useNativeDriver: true,
          }),
          Animated.timing(translateY, {
            toValue: 2,
            duration: 40,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(translateX, {
            toValue: 0,
            duration: 40,
            useNativeDriver: true,
          }),
          Animated.timing(translateY, {
            toValue: 0,
            duration: 40,
            useNativeDriver: true,
          }),
        ]),
      ]);

      Animated.parallel([
        glitchSequence,
        Animated.timing(opacity, {
          toValue: 0,
          duration: 300,
          delay: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [active]);

  if (!active) return null;

  return (
    <Animated.View
      style={[
        styles.effectOverlay,
        {
          backgroundColor: 'rgba(0, 0, 0, 0.15)',
          transform: [{ translateX }, { translateY }],
          opacity,
        },
      ]}
    />
  );
};

const ShakeEffect: React.FC<{ active: boolean }> = ({ active }) => {
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (active) {
      shakeAnim.setValue(0);
      Animated.sequence([
        Animated.timing(shakeAnim, {
          toValue: 1,
          duration: 60,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -1,
          duration: 60,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 1,
          duration: 60,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -1,
          duration: 60,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 0.5,
          duration: 60,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -0.5,
          duration: 60,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 0,
          duration: 60,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [active]);

  if (!active) return null;

  const translateX = shakeAnim.interpolate({
    inputRange: [-1, -0.5, 0, 0.5, 1],
    outputRange: [-10, -5, 0, 5, 10],
  });

  const translateY = shakeAnim.interpolate({
    inputRange: [-1, -0.5, 0, 0.5, 1],
    outputRange: [5, 2, 0, -2, -5],
  });

  return (
    <Animated.View
      style={[
        styles.effectOverlay,
        {
          backgroundColor: 'rgba(0, 0, 0, 0.08)',
          transform: [{ translateX }, { translateY }],
        },
      ]}
    />
  );
};

const PulseEffect: React.FC<{ active: boolean }> = ({ active }) => {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (active) {
      opacity.setValue(0.5);
      Animated.sequence([
        Animated.timing(scale, {
          toValue: 1.03,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 0.97,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [active]);

  if (!active) return null;

  return (
    <Animated.View
      style={[
        styles.effectOverlay,
        {
          backgroundColor: 'rgba(201, 166, 107, 0.08)',
          transform: [{ scale }],
          opacity,
        },
      ]}
    />
  );
};

const FadeEffect: React.FC<{ active: boolean }> = ({ active }) => {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (active) {
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [active]);

  if (!active) return null;

  return (
    <Animated.View
      style={[
        styles.effectOverlay,
        {
          backgroundColor: 'rgba(0, 0, 0, 0.2)',
          opacity,
        },
      ]}
    />
  );
};


export { FlashEffect, GlitchEffect, ShakeEffect, PulseEffect, FadeEffect };

const styles = StyleSheet.create({
  effectOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
    pointerEvents: 'none',
  },
});
