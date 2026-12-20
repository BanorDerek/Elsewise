// src/components/Bottombar.tsx
import React from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { Home, LibraryBig, User } from 'lucide-react-native';
import { Text } from './ui/Text';
import { useTheme } from '../context/ThemeContext';

export type TabKey = 'home' | 'shelf' | 'profile';

interface Props {
  activeTab: TabKey;
  onTabPress: (tab: TabKey) => void;
}

const TABS: { key: TabKey; label: string; Icon: typeof Home }[] = [
  { key: 'home', label: 'Home', Icon: Home },
  { key: 'shelf', label: 'Shelf', Icon: LibraryBig },
  { key: 'profile', label: 'Profile', Icon: User },
];

export default function BottomTabBar({ activeTab, onTabPress }: Props) {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
      {TABS.map((tab) => {
        const isActive = tab.key === activeTab;
        const color = isActive ? theme.accent : theme.textMuted;
        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={tab.label}
            style={styles.tab}
            onPress={() => onTabPress(tab.key)}
          >
            <View style={[styles.iconWrap, isActive && { backgroundColor: theme.accentSoft }]}>
              <tab.Icon size={22} color={color} strokeWidth={isActive ? 2.4 : 2} />
            </View>
            <Text style={[styles.label, { color }, isActive && styles.labelActive]} numberOfLines={1}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 28 : 12,
  },
  tab: { flex: 1, alignItems: 'center', gap: 4, minHeight: 48 },
  iconWrap: { width: 56, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  label: { fontSize: 12, fontWeight: '600' },
  labelActive: { fontWeight: '800' },
});
