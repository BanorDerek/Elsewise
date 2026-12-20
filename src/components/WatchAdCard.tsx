// src/components/WatchAdCard.tsx
// "Watch a short video: +5 gems". Shows how many are left today, plays the
// ad, and says clearly what happened afterwards.

import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, View } from 'react-native';
import { Clapperboard, Gem, Play } from 'lucide-react-native';
import { Text } from './ui/Text';
import { useTheme } from '../context/ThemeContext';
import RewardedAdService, { AdStatus } from '../services/RewardedAdService';
import { radius } from '../theme/tokens';

export default function WatchAdCard() {
  const { theme } = useTheme();
  const [status, setStatus] = useState<AdStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(false);

  const refresh = useCallback(async () => {
    setStatus(await RewardedAdService.getStatus());
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const watch = async () => {
    setPlaying(true);
    const result = await RewardedAdService.watch();
    setPlaying(false);
    switch (result.status) {
      case 'rewarded':
        Alert.alert('Gems added', `+${result.gemsAdded} gems. Thanks for watching!`);
        break;
      case 'pending':
        Alert.alert('Almost there', 'Your gems are on their way and will appear in a moment.');
        break;
      case 'closed_early':
        Alert.alert('No gems this time', 'Watch the whole video to get your gems.');
        break;
      case 'limit':
        Alert.alert('That\'s all for today', 'You\'ve watched every free video for today. Come back tomorrow for more.');
        break;
      case 'unavailable':
        Alert.alert('No video right now', result.message);
        break;
    }
    void refresh();
  };

  const left = status?.remainingToday ?? 0;
  const disabled = loading || playing || !status || left <= 0;
  const subtitle = loading
    ? 'Checking…'
    : !status
      ? 'Go online to watch videos for gems'
      : left > 0
        ? `${left} of ${status.dailyLimit} left today`
        : 'Come back tomorrow for more';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      accessibilityLabel={`Watch a short video for ${status?.reward ?? 5} free gems. ${subtitle}`}
      onPress={watch}
      disabled={disabled}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.free, opacity: disabled && !playing ? 0.6 : pressed ? 0.85 : 1 },
      ]}
    >
      <View style={[styles.icon, { backgroundColor: theme.freeSoft }]}>
        <Clapperboard size={20} color={theme.free} strokeWidth={2.2} />
      </View>
      <View style={styles.body}>
        <Text style={[styles.title, { color: theme.textPrimary }]} numberOfLines={1}>
          Watch a short video
        </Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>
      {playing ? (
        <ActivityIndicator color={theme.free} />
      ) : (
        <View style={[styles.reward, { backgroundColor: theme.free }]}>
          <Play size={12} color={theme.background} fill={theme.background} strokeWidth={0} />
          <Text style={[styles.rewardText, { color: theme.background }]}>+{status?.reward ?? 5}</Text>
          <Gem size={13} color={theme.background} strokeWidth={2.6} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: radius.lg, borderWidth: 1.5, marginBottom: 20 },
  icon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, gap: 2 },
  title: { fontSize: 17, fontWeight: '800' },
  subtitle: { fontSize: 13, fontWeight: '600' },
  reward: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 36, paddingHorizontal: 12, borderRadius: radius.pill },
  rewardText: { fontSize: 15, fontWeight: '900' },
});
