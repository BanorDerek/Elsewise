// src/components/CloseupOverlay.tsx
//
// A clue, full screen: the scene blurs behind it and the object (the bracelet
// in the footage, the card on the orchid) zooms in with a short caption.
// A tap anywhere goes back to the story. Screen readers hear the caption and
// stay inside it until it's closed. With Reduce Motion on, it only fades.

import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Image,
  ImageSourcePropType,
  Pressable,
  SafeAreaView,
  StyleSheet,
  View,
} from 'react-native';
import { Search } from 'lucide-react-native';
import { Text } from './ui/Text';
import { onArt } from '../theme/colors';

export default function CloseupOverlay({
  image,
  caption,
  background,
  onClose,
}: {
  image: ImageSourcePropType;
  caption: string;
  background: ImageSourcePropType;
  onClose: () => void;
}) {
  const fade = useRef(new Animated.Value(0)).current;
  const zoom = useRef(new Animated.Value(0.86)).current;
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then(reduce => {
        if (!alive) return;
        if (reduce) zoom.setValue(1);
        Animated.parallel([
          Animated.timing(fade, {
            toValue: 1,
            duration: 240,
            useNativeDriver: true,
          }),
          reduce
            ? Animated.delay(0)
            : Animated.spring(zoom, {
                toValue: 1,
                friction: 7,
                tension: 60,
                useNativeDriver: true,
              }),
        ]).start();
        // A short pause before a tap counts, so a fast double tap on the
        // dialogue doesn't close the picture before the reader sees it.
        setTimeout(() => alive && setReady(true), 350);
      });
    AccessibilityInfo.announceForAccessibility?.(`Close-up. ${caption}`);
    return () => {
      alive = false;
      fade.stopAnimation();
      zoom.stopAnimation();
    };
  }, [fade, zoom, caption]);

  const close = () => {
    if (ready) onClose();
  };

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, { opacity: fade }]}
      accessibilityViewIsModal
      onAccessibilityEscape={onClose}
    >
      <View style={[StyleSheet.absoluteFill, styles.base]} />
      <Image
        source={background}
        blurRadius={24}
        resizeMode="cover"
        style={StyleSheet.absoluteFill}
        accessible={false}
      />
      <View style={[StyleSheet.absoluteFill, styles.tint]} />
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={close}
        accessible={false}
        importantForAccessibility="no"
      />
      <SafeAreaView style={styles.safe} pointerEvents="box-none">
        <View style={styles.label} pointerEvents="none">
          <Search size={14} color={onArt.body} strokeWidth={2.4} />
          <Text style={styles.labelText}>CLOSE-UP</Text>
        </View>
        <Animated.View
          style={[styles.frame, { transform: [{ scale: zoom }] }]}
          pointerEvents="none"
        >
          <Image
            source={image}
            resizeMode="cover"
            style={styles.image}
            accessibilityIgnoresInvertColors
            accessible
            accessibilityLabel={caption}
          />
        </Animated.View>
        <Text style={styles.caption} pointerEvents="none">
          {caption}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to the story"
          onPress={onClose}
          style={styles.continue}
        >
          <Text style={styles.continueText}>Tap to continue</Text>
        </Pressable>
      </SafeAreaView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: { backgroundColor: '#0B0F14' },
  tint: { backgroundColor: 'rgba(11,15,20,0.5)' },
  safe: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  label: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(11,15,20,0.62)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    marginBottom: 16,
  },
  labelText: {
    color: onArt.body,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  frame: {
    width: '100%',
    maxWidth: 420,
    aspectRatio: 1,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    backgroundColor: '#0B0F14',
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 12,
  },
  image: { width: '100%', height: '100%' },
  caption: {
    color: onArt.title,
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 20,
    maxWidth: 420,
  },
  continue: { paddingVertical: 12, paddingHorizontal: 18, marginTop: 18 },
  continueText: {
    color: onArt.body,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.6,
    opacity: 0.85,
  },
});
