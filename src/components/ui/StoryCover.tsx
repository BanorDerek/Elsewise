// src/components/ui/StoryCover.tsx
//
// A story's cover. Uses the real cover art when it exists; until then it
// draws a clean typographic cover (gradient + title) instead of a blank
// placeholder, so the shelf never looks broken.

import React, { useState } from 'react';
import { ImageBackground, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Text } from './Text';
import { getCover, useArtVersion } from '../../assets';
import { StoryMetadata } from '../../engine/types';

const PALETTES: [string, string][] = [
  ['#7A2E12', '#1A0B06'], // ember
  ['#0F5257', '#06191B'], // lagoon
  ['#8A5A00', '#1E1403'], // brass
  ['#1F4E79', '#08131F'], // harbour
  ['#6B1D2A', '#18070A'], // garnet
  ['#2F5D3A', '#0A170D'], // forest
];

const BY_GENRE: Record<string, [string, string]> = {
  Romance: ['#8C2F4B', '#1C0910'],
  Thriller: ['#1F4E79', '#08131F'],
  Drama: ['#8A5A00', '#1E1403'],
  'Sci-Fi': ['#0F5257', '#06191B'],
  Heist: ['#7A2E12', '#1A0B06'],
  Supernatural: ['#3B2A1A', '#0D0905'],
  Mystery: ['#2F5D3A', '#0A170D'],
};

function paletteFor(id: string, genre?: string[]): [string, string] {
  const byGenre = genre?.map((g) => BY_GENRE[g]).find(Boolean);
  if (byGenre) return byGenre;
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return PALETTES[h % PALETTES.length];
}

/** Big as possible while the longest word still fits on one line. */
function titleSize(title: string, width: number) {
  const inner = Math.max(40, width - 28);
  const longest = Math.max(4, ...title.split(/\s+/).map((w) => w.length));
  const fontSize = Math.max(13, Math.min(24, Math.floor(inner / (longest * 0.76))));
  return { fontSize, lineHeight: Math.round(fontSize * 1.18) };
}

type Props = {
  story: Pick<StoryMetadata, 'id' | 'title' | 'coverImage'> & { genre?: string[] };
  style?: StyleProp<ViewStyle>;
  radius?: number;
  /** Show the title on generated covers (off for tiny thumbnails). */
  showTitle?: boolean;
  children?: React.ReactNode;
};

export default function StoryCover({ story, style, radius = 16, showTitle = true, children }: Props) {
  useArtVersion();
  const cover = getCover(story.id, story.coverImage);
  const [width, setWidth] = useState(0);
  if (!cover.missing) {
    return (
      <ImageBackground source={cover.source} style={[styles.base, { borderRadius: radius }, style]} imageStyle={{ borderRadius: radius }} resizeMode="cover">
        {children}
      </ImageBackground>
    );
  }
  const [from, to] = paletteFor(story.id, story.genre);
  return (
    <LinearGradient
      colors={[from, to]}
      start={{ x: 0.2, y: 0 }}
      end={{ x: 0.8, y: 1 }}
      style={[styles.base, { borderRadius: radius }, style]}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      {showTitle && width > 0 && (
        <View style={styles.titleWrap} pointerEvents="none">
          {story.genre?.[0] ? <Text style={styles.genre}>{story.genre[0].toUpperCase()}</Text> : null}
          <Text style={[styles.title, titleSize(story.title, width)]} numberOfLines={4}>
            {story.title}
          </Text>
          <View style={styles.rule} />
        </View>
      )}
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  base: { overflow: 'hidden' },
  titleWrap: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, padding: 14, justifyContent: 'center' },
  genre: { color: 'rgba(255,255,255,0.7)', fontSize: 10, fontWeight: '700', letterSpacing: 1.6, marginBottom: 6 },
  title: { color: '#FFFFFF', fontSize: 22, lineHeight: 26, fontWeight: '800', letterSpacing: -0.3 },
  rule: { width: 28, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.75)', marginTop: 10 },
});
