// src/components/ui/Button.tsx
// The app's one button. Text and icon always fit: the label shrinks to one
// line before it would ever spill out, and the button grows with the text.

import React from 'react';
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { Text } from './Text';
import { useTheme } from '../../context/ThemeContext';
import { HIT, radius } from '../../theme/tokens';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  icon?: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  iconRight?: boolean;
  disabled?: boolean;
  loading?: boolean;
  size?: 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  /** Custom colours, e.g. a story's own colour or premium gold. */
  tint?: { bg: string; fg: string };
};

export default function Button({
  label,
  onPress,
  variant = 'primary',
  icon: Icon,
  iconRight,
  disabled,
  loading,
  size = 'md',
  style,
  accessibilityLabel,
  tint,
}: Props) {
  const { theme } = useTheme();
  const palette = {
    primary: { bg: theme.accent, fg: theme.onAccent, border: theme.accent },
    secondary: { bg: theme.surfaceElevated, fg: theme.textPrimary, border: theme.borderStrong },
    ghost: { bg: 'transparent', fg: theme.accent, border: 'transparent' },
    danger: { bg: theme.danger, fg: '#FFFFFF', border: theme.danger },
  }[variant];
  if (tint) Object.assign(palette, { bg: tint.bg, fg: tint.fg, border: tint.bg });
  const iconEl = Icon ? <Icon size={size === 'lg' ? 18 : 16} color={palette.fg} strokeWidth={2.4} /> : null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        size === 'lg' && styles.lg,
        { backgroundColor: palette.bg, borderColor: palette.border, opacity: disabled ? 0.45 : pressed ? 0.85 : 1 },
        pressed && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={palette.fg} />
      ) : (
        <View style={styles.row}>
          {!iconRight && iconEl}
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
            style={[styles.label, size === 'lg' && styles.labelLg, { color: palette.fg }]}
          >
            {label}
          </Text>
          {iconRight && iconEl}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: HIT,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lg: { minHeight: 52, borderRadius: radius.lg, paddingHorizontal: 22 },
  pressed: { transform: [{ scale: 0.98 }] },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, maxWidth: '100%' },
  label: { fontSize: 15, fontWeight: '700', letterSpacing: 0.1, flexShrink: 1 },
  labelLg: { fontSize: 16 },
});
