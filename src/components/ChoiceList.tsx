// src/components/ChoiceList.tsx
//
// The choices for the current scene: big, chunky buttons in the story's own
// colour, with a raised edge that presses down when tapped. They slide in one
// after another. Premium choices are gold with their gem price on the right;
// a choice you can't take yet is grey with a lock and says why. Power moves
// (choices that use up some of a stat) glow in that stat's colour and show
// how much they use.
// Each choice is its own component so its animations have their own hooks.

import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import GradientView from './ui/GradientView';
import { Check, Gem, Lock } from 'lucide-react-native';
import { Text } from './ui/Text';
import StatIcon from './StatIcon';
import ChoiceTimer from './ChoiceTimer';
import { Choice, StatDef } from '../engine/types';
import { useTheme } from '../context/ThemeContext';
import { ChoicePalette, PREMIUM_CHOICE, choicePalette } from '../theme/storyColors';

interface ChoiceListProps {
  choices: Choice[];
  onChoose: (id: string) => void;
  gemBalance?: number;
  /** Gem choices bought in an earlier playthrough: shown as unlocked, no charge. */
  isOwned?: (choice: Choice) => boolean;
  stats?: Record<string, number>;
  statDefs?: StatDef[];
  onGemPurchasePress?: () => void;
  disabled?: boolean;
  /** The story's own colours for its choice buttons. */
  palette?: ChoicePalette;
  /** Timed choice: seconds to choose. Leave out for no countdown. */
  /** Tighter buttons, when the screen is short on room. */
  dense?: boolean;
  timer?: number;
  /** Called once when the countdown runs out. */
  onTimeout?: () => void;
}

const EDGE = 5;

function requirementStatus(choice: Choice, stats: Record<string, number>) {
  if (choice.statCost) {
    const current = stats[choice.statCost.stat] ?? 0;
    return { met: current >= choice.statCost.amount, current, required: choice.statCost.amount };
  }
  if (!choice.statRequirement) return { met: true, current: 0, required: 0 };
  const current = stats[choice.statRequirement.stat] ?? 0;
  return { met: current >= choice.statRequirement.minValue, current, required: choice.statRequirement.minValue };
}

function ChoiceItem({
  choice,
  index,
  onChoose,
  gemBalance,
  stats,
  statLabel,
  statDef,
  owned,
  onGemPurchasePress,
  disabled,
  palette,
  dense,
}: {
  dense?: boolean;
  owned?: boolean;
  choice: Choice;
  index: number;
  onChoose: (id: string) => void;
  gemBalance: number;
  stats: Record<string, number>;
  statLabel?: string;
  /** Power moves: the stat they use up (for its colour and icon). */
  statDef?: StatDef;
  onGemPurchasePress?: () => void;
  disabled?: boolean;
  palette: ChoicePalette;
}) {
  const { theme } = useTheme();
  const enter = useRef(new Animated.Value(0)).current;
  const press = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 300,
      delay: 60 + index * 70,
      easing: Easing.out(Easing.back(1.4)),
      useNativeDriver: true,
    }).start();
  }, [enter, index]);

  const isPremium = choice.premium === true && (choice.gemCost ?? 0) > 0;
  const gemCost = choice.gemCost ?? 0;
  const affordable = !isPremium || owned || gemBalance >= gemCost;
  const req = requirementStatus(choice, stats);
  const locked = !req.met;
  const canTake = affordable && req.met && !disabled;

  const pressTo = (v: number) => Animated.timing(press, { toValue: v, duration: 80, useNativeDriver: true }).start();
  const sink = press.interpolate({ inputRange: [0, 1], outputRange: [0, EDGE - 1] });
  const slide = enter.interpolate({ inputRange: [0, 1], outputRange: [40, 0] });

  const power = choice.statCost;
  // A stat check ("needs Composure 3") is shown on the button like a power move,
  // so the reader can see which stat the choice leans on.
  const check = !power && choice.statRequirement ? { stat: choice.statRequirement.stat, amount: choice.statRequirement.minValue } : null;
  const statBadge = power ?? check;
  const powerPalette = statBadge ? choicePalette(statDef?.color) : null;
  const fill = locked ? '#4B5563' : powerPalette?.fill ?? palette.fill;
  const edge = locked ? '#1F2937' : powerPalette?.edge ?? palette.edge;
  const textColor = isPremium ? PREMIUM_CHOICE.text : '#FFFFFF';

  const face = (
    <View style={styles.row}>
      {locked && <Lock size={17} color="#E5E7EB" strokeWidth={2.4} />}
      <Text style={[styles.text, dense && styles.textDense, { color: textColor }]}>{choice.text}</Text>
      {isPremium && !owned && (
        <View style={styles.price}>
          <Gem size={14} color="#FFC85C" strokeWidth={2.6} />
          <Text style={styles.priceText}>{gemCost}</Text>
        </View>
      )}
      {isPremium && owned && (
        <View style={styles.price}>
          <Check size={14} color="#7CF0A0" strokeWidth={3} />
          <Text style={styles.priceText}>Unlocked</Text>
        </View>
      )}
      {statBadge && (
        <View style={styles.price}>
          {statDef && <StatIcon name={statDef.icon} size={15} color={statDef.color} />}
          <Text style={styles.priceText}>{statBadge.amount}</Text>
        </View>
      )}
    </View>
  );

  return (
    <Animated.View style={{ opacity: enter, transform: [{ translateX: slide }] }}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !canTake }}
        accessibilityLabel={`${choice.text}${isPremium ? (owned ? '. Already unlocked' : `. Costs ${gemCost} gems`) : ''}${power ? `. Uses ${power.amount} ${statLabel ?? power.stat}` : ''}${check ? `. Needs ${statLabel ?? check.stat} ${check.amount}` : ''}${locked ? '. Locked' : ''}`}
        onPress={() => canTake && onChoose(choice.id)}
        onPressIn={() => canTake && pressTo(1)}
        onPressOut={() => pressTo(0)}
        disabled={!canTake}
        style={[styles.wrap, !canTake && !locked && styles.dim]}
      >
        {/* the raised edge under the button */}
        <View style={[styles.edge, { backgroundColor: isPremium ? PREMIUM_CHOICE.edge : edge }]} />
        <Animated.View style={{ transform: [{ translateY: sink }] }}>
          {isPremium ? (
            <GradientView colors={[PREMIUM_CHOICE.from, PREMIUM_CHOICE.to]} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={[styles.face, dense && styles.faceDense]}>
              {face}
            </GradientView>
          ) : (
            <View style={[styles.face, dense && styles.faceDense, { backgroundColor: fill }, statBadge && !locked && statDef ? { borderWidth: 2, borderColor: statDef.color } : null]}>
              <View style={styles.highlight} />
              {face}
            </View>
          )}
        </Animated.View>
      </Pressable>

      {power && (
        <Text style={[styles.note, { color: req.met ? statDef?.color ?? theme.success : '#F3F5F7' }]}>
          {req.met
            ? `⚡ Uses ${power.amount} of your ${req.current} ${statLabel ?? power.stat}`
            : `🔒 ${statLabel ?? power.stat} ${req.current}/${req.required} needed`}
        </Text>
      )}
      {check && (
        <Text style={[styles.note, { color: req.met ? statDef?.color ?? theme.success : '#F3F5F7' }]}>
          {req.met
            ? `✓ ${statLabel ?? check.stat} ${req.current} · needs ${req.required}`
            : `🔒 ${statLabel ?? check.stat} ${req.current}/${req.required} needed`}
        </Text>
      )}
      {isPremium && !affordable && onGemPurchasePress && (
        <Pressable accessibilityRole="button" onPress={onGemPurchasePress} style={styles.getMore}>
          <Text style={[styles.getMoreText, { color: theme.premium }]}>You need {gemCost - gemBalance} more gems · Get gems</Text>
        </Pressable>
      )}
    </Animated.View>
  );
}

export default function ChoiceList({
  choices,
  onChoose,
  gemBalance = 0,
  isOwned,
  stats = {},
  statDefs = [],
  onGemPurchasePress,
  disabled,
  palette = choicePalette(),
  timer,
  onTimeout,
  dense,
}: ChoiceListProps) {
  // Opening the gem store stops the clock, so nobody is rushed into paying.
  const [timerStopped, setTimerStopped] = useState(false);
  const openGems = onGemPurchasePress
    ? () => {
        setTimerStopped(true);
        onGemPurchasePress();
      }
    : undefined;
  const labels = Object.fromEntries(statDefs.map((d) => [d.id, d.label]));
  const defs = Object.fromEntries(statDefs.map((d) => [d.id, d]));
  return (
    <View style={[styles.container, dense && styles.containerDense]}>
      {timer && onTimeout ? <ChoiceTimer seconds={timer} onTimeout={onTimeout} stopped={disabled || timerStopped} small={dense} /> : null}
      {choices.map((choice, i) => (
        <ChoiceItem
          key={choice.id}
          index={i}
          choice={choice}
          onChoose={onChoose}
          gemBalance={gemBalance}
          owned={isOwned?.(choice) ?? false}
          stats={stats}
          statLabel={choice.statCost ? labels[choice.statCost.stat] : choice.statRequirement ? labels[choice.statRequirement.stat] : undefined}
          statDef={choice.statCost ? defs[choice.statCost.stat] : choice.statRequirement ? defs[choice.statRequirement.stat] : undefined}
          onGemPurchasePress={openGems}
          disabled={disabled}
          palette={palette}
          dense={dense}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 18, gap: 12 },
  containerDense: { paddingBottom: 10, gap: 8 },
  faceDense: { minHeight: 46, paddingHorizontal: 16, paddingVertical: 10 },
  textDense: { fontSize: 15, lineHeight: 20 },
  wrap: { paddingBottom: EDGE },
  dim: { opacity: 0.6 },
  edge: { position: 'absolute', left: 0, right: 0, bottom: 0, top: EDGE, borderRadius: 20 },
  face: {
    minHeight: 56,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 14,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  highlight: { position: 'absolute', top: 0, left: 12, right: 12, height: 2, borderRadius: 1, backgroundColor: 'rgba(255,255,255,0.28)' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  text: { flex: 1, fontSize: 17, lineHeight: 23, fontWeight: '800', letterSpacing: 0.1 },
  price: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(20, 16, 6, 0.88)',
  },
  priceText: { color: '#FFFFFF', fontSize: 14, fontWeight: '900', fontVariant: ['tabular-nums'] },
  note: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
    marginLeft: 8,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowRadius: 4,
    textShadowOffset: { width: 0, height: 1 },
  },
  getMore: { paddingVertical: 6, paddingHorizontal: 6, alignSelf: 'flex-end' },
  getMoreText: { fontSize: 13, fontWeight: '800' },
});
