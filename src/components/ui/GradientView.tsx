// src/components/ui/GradientView.tsx
//
// A View with a gradient behind its content. The gradient is drawn as a
// background layer instead of wrapping the content directly: on some iOS
// builds a LinearGradient that holds children lays them out smaller than
// the box, which clipped the text on gold gem buttons.

import React from 'react';
import { StyleProp, StyleSheet, View, ViewProps, ViewStyle } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

type Point = { x: number; y: number };

type Props = ViewProps & {
  colors: string[];
  start?: Point;
  end?: Point;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
};

export default function GradientView({ colors, start, end, style, children, ...rest }: Props) {
  return (
    <View style={[styles.clip, style]} {...rest}>
      <LinearGradient colors={colors} start={start} end={end} style={StyleSheet.absoluteFill} pointerEvents="none" />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ clip: { overflow: 'hidden' } });
