// src/components/transitions/BloodTransition.tsx
// For horror/supernatural stories - blood drops and dark atmosphere

import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, Dimensions, Easing } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop, Rect } from 'react-native-svg';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

type Props = {
  onComplete: () => void;
  duration?: number;
  colors?: { primary: string; secondary: string; accent: string };
  title?: string;
  subtitle?: string;
};

const BloodDrop: React.FC<{
  index: number;
  total: number;
  progress: Animated.Value;
  color: string;
}> = ({ index, total, progress, color }) => {
  const xPos = (index / total) * SCREEN_WIDTH + Math.random() * 30 - 15;
  const delay = (index / total) * 0.5;

  const y = progress.interpolate({
    inputRange: [0, delay, delay + 0.1, 1],
    outputRange: [-100, -100, (index / total) * SCREEN_HEIGHT * 0.3, SCREEN_HEIGHT * 1.2],
  });

  const opacity = progress.interpolate({
    inputRange: [0, delay, delay + 0.2, 1],
    outputRange: [0, 0, 1, 0.6],
  });

  const scale = progress.interpolate({
    inputRange: [0, delay, 1],
    outputRange: [0.3, 0.3, 1 + (index % 3) * 0.2],
  });

  return (
    <Animated.View
      style={[
        styles.bloodDrop,
        {
          transform: [{ translateX: xPos }, { translateY: y }, { scale }],
          opacity,
          backgroundColor: color,
        },
      ]}
    />
  );
};

export const BloodTransition: React.FC<Props> = ({
  onComplete,
  duration = 2500,
  colors = { primary: '#8B0000', secondary: '#CC0000', accent: '#FF4444' },
  title = 'Blood of the Orísà',
  subtitle = 'The Awakening',
}) => {
  const progress = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.parallel([
      Animated.timing(progress, {
        toValue: 1,
        duration: duration,
        useNativeDriver: true,
        easing: Easing.inOut(Easing.ease),
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]);
    anim.start(({ finished }) => {
      if (finished) onComplete();
    });
    // Stop cleanly if the screen closes mid-transition.
    return () => anim.stop();
  }, [duration]);

  const opacity = progress.interpolate({
    inputRange: [0, 0.7, 1],
    outputRange: [1, 1, 0],
  });

  const titleOpacity = progress.interpolate({
    inputRange: [0, 0.1, 0.4, 0.7, 1],
    outputRange: [0, 0, 1, 1, 0],
  });

  return (
    <Animated.View style={[styles.container, { opacity }]}>
      <View style={styles.bloodContainer}>
        {Array.from({ length: 30 }).map((_, i) => (
          <BloodDrop
            key={i}
            index={i}
            total={30}
            progress={progress}
            color={i % 2 === 0 ? colors.primary : colors.secondary}
          />
        ))}
      </View>

      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        <Svg width={SCREEN_WIDTH} height={SCREEN_HEIGHT}>
          <Defs>
            <LinearGradient id="bloodGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="rgba(0,0,0,0.8)" />
              <Stop offset="50%" stopColor="rgba(139,0,0,0.4)" />
              <Stop offset="100%" stopColor="rgba(0,0,0,0.9)" />
            </LinearGradient>
          </Defs>
          <Rect width={SCREEN_WIDTH} height={SCREEN_HEIGHT} fill="url(#bloodGrad)" />
        </Svg>
      </Animated.View>

      <Animated.Text style={[styles.titleText, { opacity: titleOpacity }]}>
        {title}
      </Animated.Text>
      <Animated.Text style={[styles.subtitleText, { opacity: titleOpacity }]}>
        {subtitle}
      </Animated.Text>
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
    backgroundColor: '#0F0B14',
  },
  bloodContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  bloodDrop: {
    position: 'absolute',
    width: 8,
    height: 12,
    borderRadius: 4,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  titleText: {
    color: '#FF4444',
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: 3,
    textAlign: 'center',
    textShadowColor: 'rgba(255, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
    zIndex: 10,
  },
  subtitleText: {
    color: '#CC0000',
    fontSize: 14,
    fontWeight: '400',
    letterSpacing: 4,
    textAlign: 'center',
    opacity: 0.7,
    marginTop: 12,
    zIndex: 10,
  },
});