// src/components/StoryTransition.tsx
//
// Dramatic opening transition for Story Loom
// Creates a vortex/tornado/whirlwind effect that sweeps across the screen
// revealing the story beneath

import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, Dimensions, ImageBackground, Easing } from 'react-native';
import Svg, { Path, Defs, RadialGradient, Stop, Circle, LinearGradient } from 'react-native-svg';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

type Props = {
  onComplete: () => void;
  duration?: number; // Total transition duration in ms
};

// Particle component for the vortex effect
const VortexParticle: React.FC<{
  index: number;
  total: number;
  progress: Animated.Value;
  radius: number;
}> = ({ index, total, progress, radius }) => {
  const angle = (index / total) * Math.PI * 2;
  const startRadius = radius * 0.2;
  
  // Random offset for organic feel
  const offsetX = (index % 7 - 3) * 3;
  const offsetY = (index % 11 - 5) * 2;

  const x = progress.interpolate({
    inputRange: [0, 0.3, 0.6, 1],
    outputRange: [
      SCREEN_WIDTH / 2 + Math.cos(angle) * startRadius + offsetX,
      SCREEN_WIDTH / 2 + Math.cos(angle + 0.5) * (radius * 0.5) + offsetX,
      SCREEN_WIDTH / 2 + Math.cos(angle + 1) * (radius * 0.8) + offsetX,
      SCREEN_WIDTH / 2 + Math.cos(angle * 3 + 2) * radius * 1.2 + offsetX,
    ],
  });

  const y = progress.interpolate({
    inputRange: [0, 0.3, 0.6, 1],
    outputRange: [
      SCREEN_HEIGHT / 2 + Math.sin(angle) * startRadius + offsetY,
      SCREEN_HEIGHT / 2 + Math.sin(angle + 0.5) * (radius * 0.5) + offsetY,
      SCREEN_HEIGHT / 2 + Math.sin(angle + 1) * (radius * 0.8) + offsetY,
      SCREEN_HEIGHT / 2 + Math.sin(angle * 3 + 2) * radius * 1.2 + offsetY,
    ],
  });

  const opacity = progress.interpolate({
    inputRange: [0, 0.2, 0.8, 1],
    outputRange: [1, 0.9, 0.4, 0],
  });

  const scale = progress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.3, 1, 0.1],
  });

  const color = `hsl(${40 + (index / total) * 20}, ${80 + (index / total) * 20}%, ${60 + (index / total) * 30}%)`;

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          transform: [{ translateX: x }, { translateY: y }, { scale }],
          opacity,
          backgroundColor: color,
        },
      ]}
    />
  );
};

// Main Transition Component
export const StoryTransition: React.FC<Props> = ({ onComplete, duration = 2000 }) => {
  const progress = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // Number of particles
  const PARTICLE_COUNT = 60;
  const radius = Math.min(SCREEN_WIDTH, SCREEN_HEIGHT) * 0.7;

  useEffect(() => {
    // Start the vortex animation
    Animated.parallel([
      Animated.timing(progress, {
        toValue: 1,
        duration: duration,
        useNativeDriver: true,
        easing: Easing.inOut(Easing.ease),
      }),
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: duration,
        useNativeDriver: true,
        easing: Easing.inOut(Easing.ease),
      }),
      Animated.timing(scaleAnim, {
        toValue: 1.2,
        duration: duration,
        useNativeDriver: true,
        easing: Easing.inOut(Easing.ease),
      }),
    ]).start(() => {
      onComplete();
    });
  }, [duration]);

  const rotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '720deg'],
  });

  const scale = scaleAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 1.5, 2],
  });

  const opacity = progress.interpolate({
    inputRange: [0, 0.7, 1],
    outputRange: [1, 1, 0],
  });

  const swirlOpacity = progress.interpolate({
    inputRange: [0, 0.2, 1],
    outputRange: [0.6, 1, 0],
  });

  return (
    <Animated.View style={[styles.container, { opacity }]}>
      {/* Background particles swirling */}
      <View style={styles.particleContainer}>
        {Array.from({ length: PARTICLE_COUNT }).map((_, i) => (
          <VortexParticle
            key={i}
            index={i}
            total={PARTICLE_COUNT}
            progress={progress}
            radius={radius}
          />
        ))}
      </View>

      {/* Swirling text/title */}
      <Animated.View
        style={[
          styles.textContainer,
          {
            transform: [{ rotate: rotation }, { scale }],
            opacity: swirlOpacity,
          },
        ]}
      >
        <Svg width={300} height={300} viewBox="0 0 300 300">
          <Defs>
            <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#C9A66B" stopOpacity="0.3" />
              <Stop offset="100%" stopColor="#C9A66B" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle cx="150" cy="150" r="120" fill="url(#glow)" />
          
          {/* Orisha symbol - simplified Oshun/Orunmila symbol */}
          <Path
            d="M150 30 
               C180 30, 200 50, 210 80 
               C220 110, 215 140, 200 170 
               C185 200, 160 220, 140 240 
               C120 260, 100 270, 90 260 
               C80 250, 85 220, 100 190 
               C115 160, 140 140, 160 120 
               C180 100, 190 80, 180 60 
               C170 40, 150 30, 150 30Z"
            stroke="#C9A66B"
            strokeWidth="2"
            fill="none"
          />
          <Path
            d="M150 50 
               C170 50, 185 65, 190 90 
               C195 115, 185 140, 170 160 
               C155 180, 135 190, 120 200 
               C105 210, 95 215, 90 210 
               C85 205, 90 185, 105 165 
               C120 145, 145 130, 165 115 
               C185 100, 185 80, 170 65 
               C155 50, 150 50, 150 50Z"
            stroke="#C9A66B"
            strokeWidth="1.5"
            fill="rgba(201, 166, 107, 0.05)"
          />
          <Circle cx="150" cy="150" r="4" fill="#C9A66B" />
          
          {/* Crescent moon */}
          <Path
            d="M220 70 
               C230 90, 235 120, 220 150 
               C205 180, 180 190, 160 180 
               C170 170, 185 145, 185 120 
               C185 95, 195 80, 220 70Z"
            fill="#C9A66B"
            opacity="0.2"
          />
        </Svg>
      </Animated.View>

      {/* Title text */}
      <Animated.Text
        style={[
          styles.titleText,
          {
            opacity: swirlOpacity,
            transform: [{ scale: scale }],
          },
        ]}
      >
        Blood of the Orísà
      </Animated.Text>

      <Animated.Text
        style={[
          styles.subtitleText,
          {
            opacity: swirlOpacity.interpolate({
              inputRange: [0, 0.5, 1],
              outputRange: [0, 0.8, 0],
            }),
          },
        ]}
      >
        Season 1: The Awakening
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
    backgroundColor: '#0F0B14',
    zIndex: 999,
    justifyContent: 'center',
    alignItems: 'center',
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
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#C9A66B',
    shadowColor: '#C9A66B',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
  },
  textContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 300,
    height: 300,
  },
  titleText: {
    position: 'absolute',
    color: '#F4E7D8',
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 2,
    textAlign: 'center',
    textShadowColor: 'rgba(201, 166, 107, 0.3)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
    marginTop: 320,
  },
  subtitleText: {
    position: 'absolute',
    color: '#C9A66B',
    fontSize: 14,
    fontWeight: '400',
    letterSpacing: 4,
    textAlign: 'center',
    opacity: 0.7,
    marginTop: 365,
  },
});