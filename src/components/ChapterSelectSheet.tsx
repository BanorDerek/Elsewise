// src/components/ChapterSelectSheet.tsx
//
// Lists every chapter of a story: finished ones can be replayed, the one
// you're in can be restarted, and the rest stay locked. Picking a chapter
// asks first, because replaying undoes everything from that point on and
// locks the chapters after it until you reach them again.

import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Check, Lock, RotateCcw, TriangleAlert, X } from 'lucide-react-native';
import { Text } from './ui/Text';
import Button from './ui/Button';
import { useTheme } from '../context/ThemeContext';
import { ChapterProgress } from '../engine/types';
import { radius } from '../theme/tokens';

type Props = {
  visible: boolean;
  storyTitle: string;
  chapters: ChapterProgress[];
  onReplay: (chapterNumber: number) => void;
  onClose: () => void;
};

export default function ChapterSelectSheet({ visible, storyTitle, chapters, onReplay, onClose }: Props) {
  const { theme } = useTheme();
  const [confirming, setConfirming] = useState<ChapterProgress | null>(null);

  useEffect(() => {
    if (!visible) setConfirming(null);
  }, [visible]);

  const furthest = Math.max(0, ...chapters.filter((c) => c.status !== 'locked').map((c) => c.chapter.number));

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={[styles.backdrop, { backgroundColor: theme.scrim }]} onPress={onClose} accessibilityLabel="Close" />
      <View style={[styles.sheet, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={[styles.grabber, { backgroundColor: theme.borderStrong }]} />

        {confirming ? (
          <Confirm
            item={confirming}
            furthest={furthest}
            onCancel={() => setConfirming(null)}
            onConfirm={() => {
              onReplay(confirming.chapter.number);
              setConfirming(null);
            }}
          />
        ) : (
          <>
            <View style={styles.header}>
              <View style={styles.headerText}>
                <Text style={[styles.overline, { color: theme.textMuted }]} numberOfLines={1}>
                  {storyTitle.toUpperCase()}
                </Text>
                <Text style={[styles.title, { color: theme.textPrimary }]}>Chapters</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close chapters"
                onPress={onClose}
                style={[styles.close, { backgroundColor: theme.surfaceElevated }]}
              >
                <X size={20} color={theme.textSecondary} strokeWidth={2.2} />
              </Pressable>
            </View>
            <Text style={[styles.help, { color: theme.textSecondary }]}>
              Replay any chapter you've reached. Chapters unlock as you finish the one before.
            </Text>

            <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
              {chapters.map((item) => (
                <ChapterRow key={item.chapter.number} item={item} onPress={() => setConfirming(item)} />
              ))}
            </ScrollView>
          </>
        )}
      </View>
    </Modal>
  );
}

function ChapterRow({ item, onPress }: { item: ChapterProgress; onPress: () => void }) {
  const { theme } = useTheme();
  const { chapter, status, canReplay } = item;
  const tappable = status !== 'locked' && canReplay;

  const statusText =
    status === 'done'
      ? 'Finished'
      : status === 'current'
        ? "You're here"
        : status === 'next'
          ? 'Up next'
          : `Finish Chapter ${chapter.number - 1} to unlock`;
  const statusColor = status === 'done' ? theme.success : status === 'current' || status === 'next' ? theme.accent : theme.textMuted;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !tappable }}
      accessibilityLabel={`Chapter ${chapter.number}, ${chapter.title}. ${statusText}`}
      onPress={tappable ? onPress : undefined}
      disabled={!tappable}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: status === 'current' ? theme.accentSoft : theme.surfaceElevated,
          borderColor: status === 'current' ? theme.accent : 'transparent',
          opacity: status === 'locked' ? 0.6 : pressed ? 0.85 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.badge,
          status === 'done' && { backgroundColor: theme.success },
          status === 'current' && { backgroundColor: theme.accent },
          status === 'locked' && { backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border },
          status === 'next' && { backgroundColor: theme.accentSoft, borderWidth: 1.5, borderColor: theme.accent },
        ]}
      >
        {status === 'done' ? (
          <Check size={18} color={theme.background} strokeWidth={3} />
        ) : status === 'locked' ? (
          <Lock size={16} color={theme.textMuted} strokeWidth={2.4} />
        ) : (
          <Text style={[styles.badgeText, { color: status === 'next' ? theme.accent : theme.onAccent }]}>{chapter.number}</Text>
        )}
      </View>

      <View style={styles.rowBody}>
        <Text style={[styles.rowOverline, { color: theme.textMuted }]}>CHAPTER {chapter.number}</Text>
        <Text style={[styles.rowTitle, { color: theme.textPrimary }]} numberOfLines={2}>
          {chapter.title}
        </Text>
        <Text style={[styles.rowStatus, { color: statusColor }]} numberOfLines={2}>
          {statusText}
        </Text>
      </View>

      {tappable && (
        <View style={[styles.action, { borderColor: theme.borderStrong }]}>
          <RotateCcw size={14} color={theme.textPrimary} strokeWidth={2.4} />
          <Text style={[styles.actionText, { color: theme.textPrimary }]}>{status === 'current' ? 'Restart' : 'Replay'}</Text>
        </View>
      )}
    </Pressable>
  );
}

function Confirm({
  item,
  furthest,
  onCancel,
  onConfirm,
}: {
  item: ChapterProgress;
  furthest: number;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const { theme } = useTheme();
  const n = item.chapter.number;
  const isCurrent = item.status === 'current';
  const later = furthest > n ? (furthest - n === 1 ? `Chapter ${n + 1}` : `Chapters ${n + 1}–${furthest}`) : null;

  return (
    <View style={styles.confirm}>
      <View style={[styles.warnIcon, { backgroundColor: theme.dangerSoft }]}>
        <TriangleAlert size={26} color={theme.danger} strokeWidth={2.2} />
      </View>
      <Text style={[styles.confirmTitle, { color: theme.textPrimary }]}>
        {isCurrent ? `Restart Chapter ${n}?` : `Replay Chapter ${n}?`}
      </Text>
      <Text style={[styles.confirmChapter, { color: theme.textSecondary }]}>“{item.chapter.title}”</Text>

      <View style={[styles.points, { backgroundColor: theme.surfaceElevated }]}>
        <Point>
          {isCurrent
            ? 'You go back to the start of this chapter. The choices you made in it are undone.'
            : `You go back to the start of Chapter ${n}. Every choice you made from there on is undone, so the outcome can change.`}
        </Point>
        {later ? <Point>{`${later} will lock again until you finish Chapter ${n}.`}</Point> : null}
        {n > 1 ? <Point>{`Your choices before Chapter ${n} stay the same.`}</Point> : null}
        <Point>Gems you spent after this point are not refunded.</Point>
      </View>

      <Button label={isCurrent ? `Restart Chapter ${n}` : `Replay Chapter ${n}`} icon={RotateCcw} size="lg" onPress={onConfirm} style={styles.confirmButton} />
      <Button label="Cancel" variant="secondary" size="lg" onPress={onCancel} style={styles.confirmButton} />
    </View>
  );
}

function Point({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme();
  return (
    <View style={styles.point}>
      <View style={[styles.dot, { backgroundColor: theme.textMuted }]} />
      <Text style={[styles.pointText, { color: theme.textPrimary }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1 },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    maxHeight: '88%',
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingBottom: 34,
  },
  grabber: { width: 40, height: 5, borderRadius: 3, alignSelf: 'center', marginTop: 10, marginBottom: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerText: { flex: 1 },
  overline: { fontSize: 11, fontWeight: '800', letterSpacing: 1.4 },
  title: { fontSize: 26, fontWeight: '800', letterSpacing: -0.4, marginTop: 2 },
  close: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  help: { fontSize: 14, lineHeight: 20, marginTop: 8, marginBottom: 14 },
  list: { flexGrow: 0 },
  listContent: { gap: 10, paddingBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: radius.lg, borderWidth: 1.5 },
  badge: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 17, fontWeight: '900' },
  rowBody: { flex: 1, gap: 2 },
  rowOverline: { fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  rowTitle: { fontSize: 16, lineHeight: 21, fontWeight: '700' },
  rowStatus: { fontSize: 13, fontWeight: '600' },
  action: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, height: 34, borderRadius: radius.pill, borderWidth: 1 },
  actionText: { fontSize: 13, fontWeight: '700' },
  confirm: { alignItems: 'center', paddingTop: 6 },
  warnIcon: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  confirmTitle: { fontSize: 24, fontWeight: '800', textAlign: 'center' },
  confirmChapter: { fontSize: 16, marginTop: 4, marginBottom: 18, textAlign: 'center' },
  points: { alignSelf: 'stretch', borderRadius: radius.lg, padding: 16, gap: 10, marginBottom: 18 },
  point: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  dot: { width: 6, height: 6, borderRadius: 3, marginTop: 8 },
  pointText: { flex: 1, fontSize: 15, lineHeight: 21 },
  confirmButton: { alignSelf: 'stretch', marginTop: 10 },
});
