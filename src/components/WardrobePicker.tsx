// src/components/WardrobePicker.tsx
//
// A wardrobe moment: "What will Ada wear to the wedding?" The reader swipes
// through outfit cards under the scene (the speaker and the question stay on
// screen). Tapping one blurs the scene and shows the whole look big, head to
// shoes, with a light sweep and sparkles (LookStage). Then they wear it. Free looks
// say Free, bought ones say Owned, the rest show their gem price. Outfits
// without full-length art show the waist-up image, and outfits with no art at
// all show a designed swatch, so the picker never looks broken.

import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, ImageSourcePropType, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import GradientView from './ui/GradientView';
import { Check, Gem, Shirt, Sparkles } from 'lucide-react-native';
import { Text } from './ui/Text';
import Button from './ui/Button';
import { useTheme } from '../context/ThemeContext';
import { ChoicePalette, PREMIUM_CHOICE } from '../theme/storyColors';
import { radius } from '../theme/tokens';

export type WardrobeCard = {
  outfitId: string;
  name: string;
  description?: string;
  gemCost: number;
  owned: boolean;
  /** Art of the character in this outfit; null when it hasn't been made yet. */
  preview: ImageSourcePropType | null;
  /** Full-length image (characters/<id>/<outfit>/full.png); null until made. */
  full: { source: ImageSourcePropType; cutout: boolean } | null;
};

type Props = {
  prompt: string;
  cards: WardrobeCard[];
  gemBalance: number;
  palette: ChoicePalette;
  busy?: boolean;
  /** The outfit being looked at; null until the reader taps one. */
  selected: string | null;
  onSelect: (outfitId: string) => void;
  onWear: (outfitId: string) => void;
  onGetGems: () => void;
};

// Cards shrink on shorter phones so the description and the Wear button
// always fit on screen under the dialogue box.
const MAX_CARD_H = 150;
const MIN_CARD_H = 96;
const CARD_RATIO = 0.88; // width / height

export default function WardrobePicker({ prompt, cards, gemBalance, palette, busy, selected, onSelect, onWear, onGetGems }: Props) {
  const { theme } = useTheme();
  const { height } = useWindowDimensions();
  const cardH = Math.round(Math.max(MIN_CARD_H, Math.min(MAX_CARD_H, height * 0.13)));
  const cardSize = { width: Math.round(cardH * CARD_RATIO), height: cardH };
  const enter = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(enter, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [enter]);

  const card = cards.find((c) => c.outfitId === selected);
  const mustBuy = !!card && card.gemCost > 0 && !card.owned;
  const short = mustBuy ? card.gemCost - gemBalance : 0;

  return (
    <Animated.View
      style={[
        styles.panel,
        { opacity: enter, transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }] },
      ]}
    >
      <View style={styles.header}>
        <View style={[styles.headerIcon, { backgroundColor: palette.fill }]}>
          <Shirt size={16} color="#FFFFFF" strokeWidth={2.4} />
        </View>
        <Text style={styles.prompt}>{prompt}</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cards}>
        {cards.map((c) => {
          const isSel = c.outfitId === card?.outfitId;
          const premium = c.gemCost > 0;
          return (
            <Pressable
              key={c.outfitId}
              accessibilityRole="button"
              accessibilityState={{ selected: isSel }}
              accessibilityLabel={`${c.name}. ${premium && !c.owned ? `${c.gemCost} gems` : c.owned ? 'Owned' : 'Free'}`}
              onPress={() => onSelect(c.outfitId)}
              style={[
                styles.card,
                cardSize,
                { borderColor: isSel ? (premium ? PREMIUM_CHOICE.to : palette.fill) : 'rgba(255,255,255,0.14)' },
                isSel && styles.cardSelected,
              ]}
            >
              {c.preview ? (
                <Image source={c.preview} style={styles.preview} resizeMode="cover" />
              ) : (
                <GradientView
                  colors={premium ? [PREMIUM_CHOICE.from, PREMIUM_CHOICE.edge] : [palette.glow, palette.edge]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[styles.preview, styles.swatch]}
                >
                  <Shirt size={36} color="rgba(255,255,255,0.9)" strokeWidth={1.6} />
                </GradientView>
              )}
              <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.85)']} style={styles.cardShade} pointerEvents="none" />

              <View style={styles.tagRow}>
                {c.owned && premium ? (
                  <Tag bg="rgba(11,15,20,0.85)" color="#FFFFFF" icon={<Check size={11} color="#3DD68C" strokeWidth={3} />} label="Owned" />
                ) : premium ? (
                  <Tag bg={PREMIUM_CHOICE.to} color={PREMIUM_CHOICE.text} icon={<Gem size={11} color={PREMIUM_CHOICE.text} strokeWidth={2.6} />} label={String(c.gemCost)} />
                ) : (
                  <Tag bg="rgba(11,15,20,0.85)" color="#FFFFFF" label="Free" />
                )}
              </View>

              <View style={styles.cardText}>
                <Text style={styles.cardName} numberOfLines={2}>
                  {c.name}
                </Text>
              </View>
              {isSel && (
                <View style={[styles.check, { backgroundColor: premium ? PREMIUM_CHOICE.to : palette.fill }]}>
                  <Check size={14} color={premium ? PREMIUM_CHOICE.text : '#FFFFFF'} strokeWidth={3} />
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>

      {card?.description ? (
        <Text style={styles.description} numberOfLines={2}>
          {card.description}
        </Text>
      ) : null}

      {!card ? (
        <Button label="Tap a look to see it" icon={Shirt} size="lg" variant="secondary" disabled onPress={() => {}} style={styles.button} />
      ) : mustBuy && short > 0 ? (
        <Button label={`Get ${short} more gems`} icon={Gem} size="lg" variant="secondary" onPress={onGetGems} style={styles.button} />
      ) : (
        <Button
          label={mustBuy ? `Wear it for ${card.gemCost} gems` : 'Wear this'}
          icon={mustBuy ? Sparkles : Check}
          size="lg"
          loading={busy}
          onPress={() => card && onWear(card.outfitId)}
          tint={mustBuy ? { bg: PREMIUM_CHOICE.to, fg: PREMIUM_CHOICE.text } : { bg: palette.fill, fg: '#FFFFFF' }}
          style={styles.button}
        />
      )}
      {mustBuy && (
        <Text style={[styles.small, { color: theme.textMuted }]}>Yours to keep for every replay of this story.</Text>
      )}
    </Animated.View>
  );
}

// Where the little sparkles sit around the figure (fractions of the stage).
const SPARKLES = [
  { x: 0.2, y: 0.18, size: 18, delay: 0.15 },
  { x: 0.78, y: 0.26, size: 22, delay: 0.3 },
  { x: 0.14, y: 0.58, size: 14, delay: 0.45 },
  { x: 0.84, y: 0.62, size: 16, delay: 0.6 },
  { x: 0.5, y: 0.06, size: 12, delay: 0.75 },
];

/** The selected outfit, big: rises in, a light sweeps across it, sparkles twinkle. */
export function LookStage({ card, palette, onClose }: { card: WardrobeCard; palette: ChoicePalette; onClose: () => void }) {
  const [box, setBox] = useState({ width: 0, height: 0 });
  const appear = useRef(new Animated.Value(0)).current;
  const sweep = useRef(new Animated.Value(0)).current;
  const premium = card.gemCost > 0;
  const accent = premium ? PREMIUM_CHOICE.to : palette.fill;

  useEffect(() => {
    appear.setValue(0);
    sweep.setValue(0);
    Animated.parallel([
      Animated.spring(appear, { toValue: 1, friction: 8, tension: 60, useNativeDriver: true }),
      Animated.timing(sweep, { toValue: 1, duration: 1100, delay: 180, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ]).start();
  }, [card.outfitId, appear, sweep]);

  // Full-length art fills the stage; a waist-up image or swatch sits in a 3:4 frame.
  const frameH = Math.max(0, box.height - 44);
  const isFull = !!card.full;
  const frameW = isFull ? Math.min(box.width - 24, frameH * (9 / 16)) : Math.min(box.width - 48, frameH * 0.75);
  const framed = !card.full?.cutout;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Closes the full look"
      onPress={onClose}
      style={styles.stage}
      onLayout={(e) => setBox({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
      accessibilityLabel={`${card.name}, shown full length`}
    >
      {box.height > 0 && (
        <>
          <Animated.View
            pointerEvents="none"
            style={[
              styles.glow,
              {
                width: frameH * 0.8,
                height: frameH * 0.8,
                borderRadius: frameH * 0.4,
                backgroundColor: premium ? PREMIUM_CHOICE.from : palette.glow,
                opacity: appear.interpolate({ inputRange: [0, 1], outputRange: [0, 0.35] }),
                transform: [{ scale: appear.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }],
              },
            ]}
          />
          <Animated.View
            style={{
              width: frameW,
              height: frameH,
              opacity: appear,
              transform: [
                { translateY: appear.interpolate({ inputRange: [0, 1], outputRange: [36, 0] }) },
                { scale: appear.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) },
              ],
            }}
          >
            <View style={[styles.figure, framed && [styles.frame, { borderColor: accent }]]}>
              {card.full ? (
                <Image source={card.full.source} style={styles.preview} resizeMode={framed ? 'cover' : 'contain'} />
              ) : card.preview ? (
                <Image source={card.preview} style={styles.preview} resizeMode="cover" />
              ) : (
                <GradientView
                  colors={premium ? [PREMIUM_CHOICE.from, PREMIUM_CHOICE.edge] : [palette.glow, palette.edge]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[styles.preview, styles.swatch]}
                >
                  <Shirt size={72} color="rgba(255,255,255,0.9)" strokeWidth={1.4} />
                </GradientView>
              )}
              {/* The light sweep: a soft bright band that passes once across the look. */}
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.sweep,
                  {
                    width: frameW * 0.45,
                    opacity: sweep.interpolate({ inputRange: [0, 0.15, 0.85, 1], outputRange: [0, 0.9, 0.9, 0] }),
                    transform: [
                      { translateX: sweep.interpolate({ inputRange: [0, 1], outputRange: [-frameW * 0.6, frameW * 1.2] }) },
                      { skewX: '-18deg' },
                    ],
                  },
                ]}
              >
                <LinearGradient
                  colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.45)', 'rgba(255,255,255,0)']}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={StyleSheet.absoluteFill}
                />
              </Animated.View>
            </View>
          </Animated.View>
          {SPARKLES.map((s, i) => (
            <Animated.View
              key={i}
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: box.width * s.x - s.size / 2,
                top: box.height * s.y - s.size / 2,
                opacity: sweep.interpolate({
                  inputRange: [0, s.delay, Math.min(1, s.delay + 0.15), Math.min(1, s.delay + 0.35), 1],
                  outputRange: [0, 0, 1, 0, 0],
                  extrapolate: 'clamp',
                }),
                transform: [{ scale: sweep.interpolate({ inputRange: [s.delay, s.delay + 0.2], outputRange: [0.3, 1.1], extrapolate: 'clamp' }) }],
              }}
            >
              <Sparkles size={s.size} color={premium ? PREMIUM_CHOICE.to : '#FFFFFF'} strokeWidth={2} />
            </Animated.View>
          ))}
          <Animated.View style={[styles.namePill, { borderColor: accent, opacity: appear }]}>
            <Text style={styles.nameText} numberOfLines={1}>
              {card.name}
            </Text>
          </Animated.View>
        </>
      )}
    </Pressable>
  );
}

function Tag({ bg, color, label, icon }: { bg: string; color: string; label: string; icon?: React.ReactNode }) {
  return (
    <View style={[styles.tag, { backgroundColor: bg }]}>
      {icon}
      <Text style={[styles.tagText, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, alignItems: 'center', justifyContent: 'flex-start', paddingTop: 4, overflow: 'hidden' },
  glow: { position: 'absolute', top: '8%' },
  figure: { flex: 1, overflow: 'hidden' },
  frame: { borderRadius: 22, borderWidth: 3, backgroundColor: '#1D252E' },
  sweep: { position: 'absolute', top: -20, bottom: -20, left: 0 },
  namePill: {
    position: 'absolute',
    bottom: 6,
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 2,
    backgroundColor: 'rgba(11,15,20,0.88)',
    maxWidth: '80%',
  },
  nameText: { color: '#FFFFFF', fontSize: 15, fontWeight: '900' },
  panel: {
    marginHorizontal: 12,
    marginBottom: 10,
    padding: 12,
    borderRadius: radius.xl,
    backgroundColor: 'rgba(11, 15, 20, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    gap: 10,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerIcon: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  prompt: { flex: 1, color: '#FFFFFF', fontSize: 17, lineHeight: 22, fontWeight: '800' },
  cards: { gap: 12, paddingVertical: 4, paddingRight: 4 },
  card: { borderRadius: 18, borderWidth: 3, overflow: 'hidden', backgroundColor: '#1D252E' },
  cardSelected: { transform: [{ translateY: -3 }] },
  preview: { width: '100%', height: '100%' },
  swatch: { alignItems: 'center', justifyContent: 'center' },
  cardShade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '45%' },
  tagRow: { position: 'absolute', top: 8, left: 8 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
  tagText: { fontSize: 12, fontWeight: '900' },
  cardText: { position: 'absolute', left: 10, right: 10, bottom: 10 },
  cardName: { color: '#FFFFFF', fontSize: 14, lineHeight: 18, fontWeight: '800' },
  check: { position: 'absolute', top: 8, right: 8, width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  description: { color: 'rgba(255,255,255,0.8)', fontSize: 14, lineHeight: 20 },
  button: { alignSelf: 'stretch' },
  small: { fontSize: 12, textAlign: 'center', marginTop: -4 },
});
