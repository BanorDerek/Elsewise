// src/components/transitions/DreamTransition.tsx
// For dreamy/romantic/fantasy stories - soft particles and ethereal glow

import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, Dimensions, Easing } from 'react-native';
import { APP_NAME } from '../../brand';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

type Props = {
  onComplete: () => void;
  duration?: number;
  colors?: { primary: string; secondary: string; accent: string };
  title?: string;
  subtitle?: string;
};

const DreamParticle: React.FC<{
  index: number;
  total: number;
  progress: Animated.Value;
  color: string;
}> = ({ index, total, progress, color }) => {
  const xPos = (index / total) * SCREEN_WIDTH + Math.random() * 80 - 40;
  const startY = Math.random() * SCREEN_HEIGHT;

  const y = progress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [startY, startY + (Math.random() - 0.5) * 200, startY + (Math.random() - 0.5) * 400],
  });

  const opacity = progress.interpolate({
    inputRange: [0, 0.1, 0.5, 0.9, 1],
    outputRange: [0, 1, 0.8, 0.6, 0],
  });

  const scale = progress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.2, 1 + Math.random() * 0.5, 0.5],
  });

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          transform: [{ translateX: xPos }, { translateY: y }, { scale }],
          opacity,
          backgroundColor: color,
        },
      ]}
    />
  );
};

export const DreamTransition: React.FC<Props> = ({
  onComplete,
  duration = 2500,
  colors = { primary: '#E8D5F5', secondary: '#D4A5F5', accent: '#F5E6FF' },
  title = APP_NAME,
  subtitle = 'A Dream Unfolds',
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
        duration: 800,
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
    inputRange: [0, 0.2, 0.5, 0.8, 1],
    outputRange: [0, 0, 1, 1, 0],
  });

  return (
    <Animated.View style={[styles.container, { opacity }]}>
      <View style={styles.particleContainer}>
        {Array.from({ length: 40 }).map((_, i) => (
          <DreamParticle
            key={i}
            index={i}
            total={40}
            progress={progress}
            color={i % 3 === 0 ? colors.primary : i % 3 === 1 ? colors.secondary : colors.accent}
          />
        ))}
      </View>

      <Animated.View style={[styles.glow, { opacity: fadeAnim }]} />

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
  particleContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  particle: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
  glow: {
    position: 'absolute',
    width: SCREEN_WIDTH * 0.8,
    height: SCREEN_WIDTH * 0.8,
    borderRadius: SCREEN_WIDTH * 0.4,
    backgroundColor: 'rgba(212, 165, 245, 0.1)',
    shadowColor: '#D4A5F5',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 60,
  },
  titleText: {
    color: '#F4E7D8',
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 2,
    textAlign: 'center',
    textShadowColor: 'rgba(212, 165, 245, 0.3)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
    zIndex: 10,
  },
  subtitleText: {
    color: '#D4A5F5',
    fontSize: 14,
    fontWeight: '400',
    letterSpacing: 4,
    textAlign: 'center',
    opacity: 0.7,
    marginTop: 12,
    zIndex: 10,
  },
});