// src/components/TopBar.tsx
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Gem, Plus, Settings } from 'lucide-react-native';
import { Text } from './ui/Text';
import { useTheme } from '../context/ThemeContext';
import { HIT, radius } from '../theme/tokens';
import { APP_NAME } from '../brand';

interface Props {
  gemBalance: number;
  onGemPress: () => void;
  onSettingsPress: () => void;
  /** Big page title under the bar (e.g. "Shelf"). Defaults to the app name. */
  title?: string;
}

export default function TopBar({ gemBalance, onGemPress, onSettingsPress, title = APP_NAME }: Props) {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.appName, { color: theme.textPrimary }]} numberOfLines={1}>
        {title}
      </Text>

      <View style={styles.rightGroup}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${gemBalance} gems. Get more gems`}
          onPress={onGemPress}
          style={({ pressed }) => [
            styles.gemPill,
            { backgroundColor: theme.premiumSoft, borderColor: theme.border, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Gem size={16} color={theme.premium} strokeWidth={2.2} />
          <Text style={[styles.gemText, { color: theme.textPrimary }]} numberOfLines={1}>
            {gemBalance}
          </Text>
          <View style={[styles.plusBadge, { backgroundColor: theme.premium }]}>
            <Plus size={12} color={theme.background} strokeWidth={3} />
          </View>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Settings"
          onPress={onSettingsPress}
          style={({ pressed }) => [
            styles.iconButton,
            { backgroundColor: theme.surface, borderColor: theme.border, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Settings size={20} color={theme.textSecondary} strokeWidth={2} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 8,
    gap: 12,
  },
  appName: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5, flexShrink: 1 },
  rightGroup: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  gemPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 40,
    paddingLeft: 12,
    paddingRight: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  gemText: { fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] },
  plusBadge: { width: 26, height: 26, borderRadius: 13, justifyContent: 'center', alignItems: 'center' },
  iconButton: {
    width: HIT - 4,
    height: HIT - 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
