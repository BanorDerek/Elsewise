// src/components/ui/Text.tsx
//
// React Native's Text with the app's font-scale cap. Every screen imports
// Text from here instead of 'react-native' so large accessibility text sizes
// grow text without letting it burst out of buttons and badges.

import React, { forwardRef } from 'react';
import { Text as RNText, TextProps } from 'react-native';
import { MAX_FONT_SCALE } from '../../theme/tokens';

export const Text = forwardRef<RNText, TextProps>(function Text(props, ref) {
  return <RNText ref={ref} maxFontSizeMultiplier={MAX_FONT_SCALE} {...props} />;
});

export default Text;
