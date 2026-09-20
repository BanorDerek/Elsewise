// src/components/StatPopup.tsx
//
// Floating stat change notification that appears and fades out

import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet, Easing } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import Svg, { Path, Circle, G, Defs, LinearGradient, Stop } from 'react-native-svg';

export interface StatPopupData {
  stat: string;
  value: number;
  icon?: string;
  color?: string;
}

interface StatPopupProps {
  data: StatPopupData | null;
  onComplete: () => void;
  displayDuration?: number;
  fadeDuration?: number;
}

const STAT_LABELS: Record<string, string> = {
  ancestralBond: 'Ancestral Bond',
  trustTunde: 'Trust: Tunde',
  trustObi: 'Trust: Obi',
  professorTrust: 'Trust: Professor',
  senatorSuspicion: 'Senator Suspicion',
  awakeningLevel: 'Awakening Level',
  pendantKnowledge: 'Pendant Knowledge',
};

const STAT_COLORS: Record<string, string> = {
  ancestralBond: '#C9A66B',
  trustTunde: '#4A90D9',
  trustObi: '#D4A5F5',
  professorTrust: '#E8C84A',
  senatorSuspicion: '#FF4444',
  awakeningLevel: '#FF6B6B',
  pendantKnowledge: '#4CAF50',
};

// ============ SVG ICONS FOR STATS ============
const AncestralBondIcon = ({ size = 28, color = '#C9A66B' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Defs>
      <LinearGradient id="ancestralGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor={color} stopOpacity="1" />
        <Stop offset="100%" stopColor="#F5D9A0" stopOpacity="1" />
      </LinearGradient>
    </Defs>
    <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="1.5" opacity="0.2" />
    <Circle cx="12" cy="12" r="7" stroke={color} strokeWidth="1.5" />
    <Path d="M12 2 L12 8 M12 16 L12 22" stroke={color} strokeWidth="1.2" opacity="0.6" />
    <Path d="M2 12 L8 12 M16 12 L22 12" stroke={color} strokeWidth="1.2" opacity="0.6" />
    <Path d="M5 5 L9 9 M15 15 L19 19" stroke={color} strokeWidth="1.2" opacity="0.4" />
    <Path d="M19 5 L15 9 M9 15 L5 19" stroke={color} strokeWidth="1.2" opacity="0.4" />
    <Circle cx="12" cy="12" r="3" fill={color} opacity="0.3" />
    <Circle cx="12" cy="12" r="1" fill={color} />
  </Svg>
);

const TrustIcon = ({ size = 28, color = '#4A90D9' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Defs>
      <LinearGradient id="trustGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor={color} stopOpacity="1" />
        <Stop offset="100%" stopColor="#6BB5FF" stopOpacity="1" />
      </LinearGradient>
    </Defs>
    <Path d="M12 21 C12 21 4 16 4 9.5 C4 6 7 4 10 4.5 C11.5 4.8 12 5.5 12 5.5 C12 5.5 12.5 4.8 14 4.5 C17 4 20 6 20 9.5 C20 16 12 21 12 21Z" stroke={color} strokeWidth="1.5" fill="none" />
    <Path d="M12 8 L12 14 M9 11 L15 11" stroke={color} strokeWidth="1.2" opacity="0.5" />
    <Path d="M8 7 L10 9 M14 15 L16 17" stroke={color} strokeWidth="0.8" opacity="0.3" />
    <Circle cx="12" cy="12" r="2" stroke={color} strokeWidth="1" fill={color} opacity="0.2" />
  </Svg>
);

const ProfessorTrustIcon = ({ size = 28, color = '#E8C84A' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Defs>
      <LinearGradient id="profGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor={color} stopOpacity="1" />
        <Stop offset="100%" stopColor="#F5E07A" stopOpacity="1" />
      </LinearGradient>
    </Defs>
    <Path d="M12 2 L14 8 L20 8 L15.5 12.5 L17.5 18.5 L12 14.5 L6.5 18.5 L8.5 12.5 L4 8 L10 8 L12 2Z" stroke={color} strokeWidth="1.5" fill="none" />
    <Circle cx="12" cy="10" r="1.5" fill={color} opacity="0.3" />
    <Path d="M12 5 L12 7 M12 13 L12 15" stroke={color} strokeWidth="0.8" opacity="0.4" />
    <Path d="M8.5 9 L10.5 9 M13.5 9 L15.5 9" stroke={color} strokeWidth="0.6" opacity="0.3" />
  </Svg>
);

const AwakeningIcon = ({ size = 28, color = '#FF6B6B' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Defs>
      <LinearGradient id="awakeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor={color} stopOpacity="1" />
        <Stop offset="100%" stopColor="#FF9E9E" stopOpacity="1" />
      </LinearGradient>
    </Defs>
    <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.5" opacity="0.3" />
    <Circle cx="12" cy="12" r="6" stroke={color} strokeWidth="1.5" />
    <Path d="M12 3 L12 6 M12 18 L12 21 M3 12 L6 12 M18 12 L21 12" stroke={color} strokeWidth="1.2" opacity="0.6" />
    <Path d="M5.5 5.5 L7.5 7.5 M16.5 16.5 L18.5 18.5" stroke={color} strokeWidth="1" opacity="0.4" />
    <Path d="M18.5 5.5 L16.5 7.5 M7.5 16.5 L5.5 18.5" stroke={color} strokeWidth="1" opacity="0.4" />
    <Circle cx="12" cy="12" r="2.5" stroke={color} strokeWidth="1.2" fill="none" />
    <Circle cx="12" cy="12" r="1" fill={color} opacity="0.6" />
    <Path d="M12 9 L12 11 M12 13 L12 15" stroke={color} strokeWidth="0.6" opacity="0.4" />
  </Svg>
);

const PendantIcon = ({ size = 28, color = '#4CAF50' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Defs>
      <LinearGradient id="pendantGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor={color} stopOpacity="1" />
        <Stop offset="100%" stopColor="#81C784" stopOpacity="1" />
      </LinearGradient>
    </Defs>
    <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.5" opacity="0.2" />
    <Circle cx="12" cy="12" r="6" stroke={color} strokeWidth="1.5" />
    <Path d="M12 3 L12 8 M12 16 L12 21" stroke={color} strokeWidth="1.2" opacity="0.5" />
    <Path d="M3 12 L8 12 M16 12 L21 12" stroke={color} strokeWidth="1.2" opacity="0.5" />
    <Path d="M6 6 L9 9 M15 15 L18 18" stroke={color} strokeWidth="0.8" opacity="0.3" />
    <Circle cx="12" cy="12" r="2.5" stroke={color} strokeWidth="1.2" fill="none" />
    <Circle cx="12" cy="12" r="1" fill={color} opacity="0.4" />
  </Svg>
);

const SenatorIcon = ({ size = 28, color = '#FF4444' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Defs>
      <LinearGradient id="senatorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor={color} stopOpacity="1" />
        <Stop offset="100%" stopColor="#FF6B6B" stopOpacity="1" />
      </LinearGradient>
    </Defs>
    <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.5" opacity="0.2" />
    <Path d="M12 3 L12 6 M12 18 L12 21" stroke={color} strokeWidth="1.2" opacity="0.5" />
    <Path d="M7 7 L9 9 M15 15 L17 17" stroke={color} strokeWidth="1" opacity="0.3" />
    <Circle cx="12" cy="10" r="3.5" stroke={color} strokeWidth="1.5" fill="none" />
    <Path d="M8.5 15 L15.5 15" stroke={color} strokeWidth="1.5" />
    <Path d="M10 14 L10 16 M14 14 L14 16" stroke={color} strokeWidth="0.8" opacity="0.5" />
  </Svg>
);

const TrustObiIcon = ({ size = 28, color = '#D4A5F5' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Defs>
      <LinearGradient id="obiGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor={color} stopOpacity="1" />
        <Stop offset="100%" stopColor="#E8C4FF" stopOpacity="1" />
      </LinearGradient>
    </Defs>
    <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.5" opacity="0.2" />
    <Path d="M12 4 L12 8 M12 16 L12 20" stroke={color} strokeWidth="1.2" opacity="0.5" />
    <Path d="M4 12 L8 12 M16 12 L20 12" stroke={color} strokeWidth="1.2" opacity="0.5" />
    <Path d="M6 6 L8.5 8.5 M15.5 15.5 L18 18" stroke={color} strokeWidth="0.8" opacity="0.3" />
    <Circle cx="12" cy="12" r="4" stroke={color} strokeWidth="1.5" fill="none" />
    <Circle cx="12" cy="12" r="1.5" fill={color} opacity="0.4" />
  </Svg>
);

const STAT_ICON_COMPONENTS: Record<string, React.ComponentType<{ size?: number; color?: string }>> = {
  ancestralBond: AncestralBondIcon,
  trustTunde: TrustIcon,
  trustObi: TrustObiIcon,
  professorTrust: ProfessorTrustIcon,
  senatorSuspicion: SenatorIcon,
  awakeningLevel: AwakeningIcon,
  pendantKnowledge: PendantIcon,
};

export default function StatPopup({ 
  data, 
  onComplete, 
  displayDuration = 2500,
  fadeDuration = 600
}: StatPopupProps) {
  const { theme } = useTheme();
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const scale = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    if (!data) return;

    translateY.setValue(0);
    opacity.setValue(1);
    scale.setValue(0.5);

    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 6,
    }).start();

    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -80,
        duration: displayDuration + fadeDuration,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: fadeDuration,
        delay: displayDuration,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
    ]).start(() => {
      onComplete();
    });
  }, [data, displayDuration, fadeDuration]);

  if (!data) return null;

  const isPositive = data.value > 0;
  const statName = STAT_LABELS[data.stat] || data.stat;
  const color = data.color || STAT_COLORS[data.stat] || theme.accent;
  const IconComponent = STAT_ICON_COMPONENTS[data.stat];
  const sign = isPositive ? '+' : '';
  const displayValue = `${sign}${data.value}`;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity,
          transform: [{ translateY }, { scale }],
        },
      ]}
      pointerEvents="none"
    >
      <View style={[styles.popup, { borderColor: color, backgroundColor: theme.surface + 'EB' }]}>
        <View style={styles.iconContainer}>
          {IconComponent ? (
            <IconComponent size={32} color={color} />
          ) : (
            <Text style={[styles.fallbackIcon, { color }]}>✦</Text>
          )}
        </View>
        <View style={styles.textContainer}>
          <Text style={[styles.statName, { color: theme.textSecondary }]}>{statName}</Text>
          <Text style={[styles.statValue, { color }]}>
            {displayValue}
          </Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: '38%',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 999,
    pointerEvents: 'none',
  },
  popup: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderWidth: 1.5,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 12,
  },
  iconContainer: {
    marginRight: 14,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fallbackIcon: {
    fontSize: 28,
  },
  textContainer: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  statName: {
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.3,
    marginBottom: 2,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});