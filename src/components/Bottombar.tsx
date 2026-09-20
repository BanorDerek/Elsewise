// src/components/Bottombar.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Home, Compass, User } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';

export type TabKey = 'home' | 'shelf' | 'profile';

interface Props {
  activeTab: TabKey;
  onTabPress: (tab: TabKey) => void;
}

const TABS: { key: TabKey; label: string; Icon: typeof Home }[] = [
  { key: 'home', label: 'Home', Icon: Home },
  { key: 'shelf', label: 'Shelf', Icon: Compass },
  { key: 'profile', label: 'Profile', Icon: User },
];

export default function BottomTabBar({ activeTab, onTabPress }: Props) {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
      {TABS.map((tab) => {
        const isActive = tab.key === activeTab;
        return (
          <TouchableOpacity
            key={tab.key}
            style={styles.tab}
            onPress={() => onTabPress(tab.key)}
            activeOpacity={0.7}
          >
            <View style={[styles.iconWrap, isActive && [styles.iconWrapActive, { backgroundColor: theme.accentSoft }]]}>
              <tab.Icon
                size={20}
                color={isActive ? theme.accent : theme.textMuted}
                strokeWidth={isActive ? 2.4 : 2}
              />
            </View>
            <Text style={[
              styles.label, 
              { color: theme.textMuted },
              isActive && [styles.labelActive, { color: theme.accent }]
            ]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 24 : 12,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  iconWrap: {
    width: 40,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconWrapActive: {},
  label: {
    fontSize: 10,
    fontWeight: '500',
  },
  labelActive: {
    fontWeight: '700',
  },
});