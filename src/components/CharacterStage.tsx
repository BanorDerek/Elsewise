// src/components/CharacterStage.tsx
//
// The character who is talking, shown big above the speech bubble.
// - A cut-out (transparent PNG) stands in the scene with no frame.
// - Any other portrait sits in a tilted photo card with a coloured edge.
// Other characters stand on the left; the character you play stands on the
// right, so it's always clear who is speaking. The card slides in when the
// speaker changes and stays put while they keep talking.

import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, ImageSourcePropType, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text } from './ui/Text';

type Props = {
  name: string;
  image?: ImageSourcePropType | null;
  cutout?: boolean;
  color: string;
  side: 'left' | 'right';
  /** Smaller when choices also need the room. */
  compact?: boolean;
  /** What a screen reader says for the picture, e.g. "Picture of Ada, smiling". */
  alt?: string;
};

function initialsOf(name: string) {
  const parts = name.replace(/[^\p{L}\s]/gu, '').trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '?') + (parts[1]?.[0] ?? '')).toUpperCase();
}

export default function CharacterStage({ name, image, cutout, color, side, compact, alt }: Props) {
  const { width, height } = useWindowDimensions();
  const enter = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    enter.setValue(0);
    Animated.timing(enter, { toValue: 1, duration: 340, easing: Easing.out(Easing.back(1.2)), useNativeDriver: true }).start();
  }, [enter]);

  const cardH = Math.round(height * (compact ? 0.2 : 0.3));
  const cardW = Math.round(cardH * 0.75);
  const dir = side === 'left' ? -1 : 1;
  const translateX = enter.interpolate({ inputRange: [0, 1], outputRange: [dir * 60, 0] });

  if (cutout && image) {
    const h = Math.round(height * (compact ? 0.3 : 0.42));
    return (
      <Animated.View
        pointerEvents="none"
        accessible
        accessibilityRole="image"
        accessibilityLabel={alt ?? `Picture of ${name}`}
        style={[styles.row, side === 'right' && styles.right, { opacity: enter, transform: [{ translateX }] }]}
      >
        <Image source={image} style={{ width: Math.min(width * 0.7, h * 0.75), height: h }} resizeMode="contain" />
      </Animated.View>
    );
  }

  return (
    <Animated.View
      pointerEvents="none"
      accessible
      accessibilityRole="image"
      accessibilityLabel={alt ?? `Picture of ${name}`}
      style={[styles.row, side === 'right' && styles.right, { opacity: enter, transform: [{ translateX }] }]}
    >
      <View
        style={[
          styles.card,
          {
            width: cardW,
            height: cardH,
            borderColor: color,
            transform: [{ rotate: side === 'left' ? '-2.5deg' : '2.5deg' }],
          },
        ]}
      >
        {image ? (
          <Image source={image} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={[styles.image, styles.initialsWrap, { backgroundColor: color }]}>
            <Text style={styles.initials}>{initialsOf(name)}</Text>
          </View>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // Tucks slightly behind the speech bubble, which is drawn after it.
  row: { flexDirection: 'row', paddingHorizontal: 30, marginBottom: -26 },
  right: { justifyContent: 'flex-end' },
  card: {
    borderRadius: 22,
    borderWidth: 4,
    overflow: 'hidden',
    backgroundColor: '#11161C',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.45,
    shadowRadius: 18,
    elevation: 0,
  },
  image: { width: '100%', height: '100%' },
  initialsWrap: { alignItems: 'center', justifyContent: 'center' },
  initials: { color: '#FFFFFF', fontSize: 44, fontWeight: '900', letterSpacing: 1 },
});
