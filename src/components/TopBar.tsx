// src/components/TopBar.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Gem, Plus, Settings } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';

interface Props {
  gemBalance: number;
  onGemPress: () => void;
  onSettingsPress: () => void;
}

export default function TopBar({ gemBalance, onGemPress, onSettingsPress }: Props) {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.appName, { color: theme.textPrimary }]}>Story Loom</Text>

      <View style={styles.rightGroup}>
        <TouchableOpacity 
          style={[
            styles.gemPill, 
            { 
              backgroundColor: theme.surface,
              borderColor: theme.border,
            }
          ]} 
          onPress={onGemPress} 
          activeOpacity={0.8}
        >
          <Gem size={14} color={theme.premium} strokeWidth={2.2} />
          <Text style={[styles.gemText, { color: theme.premium }]}>{gemBalance}</Text>
          <View style={[styles.plusBadge, { backgroundColor: theme.premium }]}>
            <Plus size={10} color={theme.background} strokeWidth={3} />
          </View>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.iconButton, { backgroundColor: theme.surface, borderColor: theme.border }]} 
          onPress={onSettingsPress}
        >
          <Settings size={19} color={theme.textSecondary} strokeWidth={2} />
        </TouchableOpacity>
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
    paddingVertical: 12,
  },
  appName: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  rightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  gemPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingLeft: 10,
    paddingRight: 6,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  gemText: {
    fontSize: 13,
    fontWeight: '700',
  },
  plusBadge: {
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 2,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});