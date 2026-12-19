// src/components/StatIcon.tsx
// One icon set for every story's stats. Stories pick an icon by name in
// their StatDef; the colour comes from the StatDef too.

import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { StatIconName } from '../engine/types';

type Props = { name: StatIconName; size?: number; color?: string };

export default function StatIcon({ name, size = 16, color = '#C9A66B' }: Props) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none' as const };
  switch (name) {
    case 'bond':
      return (
        <Svg {...common}>
          <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="1.5" opacity="0.25" />
          <Circle cx="12" cy="12" r="7" stroke={color} strokeWidth="1.5" />
          <Path d="M12 2 L12 8 M12 16 L12 22 M2 12 L8 12 M16 12 L22 12" stroke={color} strokeWidth="1.2" opacity="0.6" />
          <Circle cx="12" cy="12" r="1.6" fill={color} />
        </Svg>
      );
    case 'heart':
      return (
        <Svg {...common}>
          <Path
            d="M12 21 C12 21 4 16 4 9.5 C4 6 7 4 10 4.5 C11.5 4.8 12 5.5 12 5.5 C12 5.5 12.5 4.8 14 4.5 C17 4 20 6 20 9.5 C20 16 12 21 12 21Z"
            stroke={color}
            strokeWidth="1.6"
            fill={color}
            fillOpacity={0.15}
          />
        </Svg>
      );
    case 'star':
      return (
        <Svg {...common}>
          <Path d="M12 2 L14.6 8.6 L21.6 9 L16.2 13.4 L18 20.4 L12 16.5 L6 20.4 L7.8 13.4 L2.4 9 L9.4 8.6Z" stroke={color} strokeWidth="1.5" fill={color} fillOpacity={0.15} />
        </Svg>
      );
    case 'spark':
      return (
        <Svg {...common}>
          <Circle cx="12" cy="12" r="6" stroke={color} strokeWidth="1.5" />
          <Path d="M12 2 L12 5 M12 19 L12 22 M2 12 L5 12 M19 12 L22 12 M5 5 L7 7 M17 17 L19 19 M19 5 L17 7 M7 17 L5 19" stroke={color} strokeWidth="1.3" opacity="0.7" />
          <Circle cx="12" cy="12" r="2" fill={color} />
        </Svg>
      );
    case 'eye':
      return (
        <Svg {...common}>
          <Path d="M2 12 C5 6.5 8.5 4.5 12 4.5 C15.5 4.5 19 6.5 22 12 C19 17.5 15.5 19.5 12 19.5 C8.5 19.5 5 17.5 2 12Z" stroke={color} strokeWidth="1.5" />
          <Circle cx="12" cy="12" r="3.5" stroke={color} strokeWidth="1.5" fill={color} fillOpacity={0.2} />
          <Circle cx="12" cy="12" r="1.2" fill={color} />
        </Svg>
      );
    case 'shield':
      return (
        <Svg {...common}>
          <Path d="M12 2.5 L20 5.5 V11.5 C20 16.5 16.5 20 12 21.5 C7.5 20 4 16.5 4 11.5 V5.5Z" stroke={color} strokeWidth="1.5" fill={color} fillOpacity={0.15} />
          <Path d="M8.5 12 L11 14.5 L15.5 9.5" stroke={color} strokeWidth="1.6" />
        </Svg>
      );
    case 'flame':
      return (
        <Svg {...common}>
          <Path d="M12 2.5 C13 6.5 18 8.5 18 14 C18 18 15.3 21.5 12 21.5 C8.7 21.5 6 18 6 14.5 C6 11.5 8 9.5 9 8 C9.5 10.5 10.5 11.5 11.5 12 C11 8.5 11.5 5 12 2.5Z" stroke={color} strokeWidth="1.5" fill={color} fillOpacity={0.15} />
        </Svg>
      );
    case 'coin':
      return (
        <Svg {...common}>
          <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.5" fill={color} fillOpacity={0.12} />
          <Circle cx="12" cy="12" r="5.5" stroke={color} strokeWidth="1.2" opacity="0.7" />
        </Svg>
      );
    case 'key':
      return (
        <Svg {...common}>
          <Circle cx="8" cy="12" r="4.5" stroke={color} strokeWidth="1.5" />
          <Path d="M12.5 12 H21 M18 12 V15.5 M15.5 12 V14.5" stroke={color} strokeWidth="1.6" />
        </Svg>
      );
    case 'mask':
    default:
      return (
        <Svg {...common}>
          <Rect x="3" y="7" width="18" height="10" rx="5" stroke={color} strokeWidth="1.5" />
          <Circle cx="8.5" cy="12" r="1.8" fill={color} />
          <Circle cx="15.5" cy="12" r="1.8" fill={color} />
        </Svg>
      );
  }
}
