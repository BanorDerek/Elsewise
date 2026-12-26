// src/components/AccountSection.tsx
//
// The top of Settings: the reader's Player ID, and linking Apple, Google or
// Game Center so their progress and gems are never lost. Also deletes the
// account (Apple and Google require this to be possible inside the app).

import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Share,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { AppleButton } from '@invertase/react-native-apple-authentication';
import {
  CloudCheck,
  Gamepad2,
  IdCard,
  Share2,
  ShieldCheck,
  Trash2,
  UserRound,
} from 'lucide-react-native';
import { Text } from './ui/Text';
import AccountService, {
  Account,
  linkWithDialogs,
  Provider,
  PROVIDER_NAMES,
} from '../services/AccountService';

type Props = { theme: any; isDarkMode: boolean };

function savedAgo(iso: string | null): string {
  if (!iso) return 'Not saved yet';
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 2) return 'Saved just now';
  if (mins < 60) return `Saved ${mins} minutes ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `Saved ${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  return `Saved on ${new Date(iso).toLocaleDateString()}`;
}

export default function AccountSection({ theme, isDarkMode }: Props) {
  const [account, setAccount] = useState<Account | null>(
    AccountService.getAccount(),
  );
  const [busy, setBusy] = useState<Provider | 'delete' | null>(null);

  useEffect(() => {
    const off = AccountService.subscribe(setAccount);
    void AccountService.refresh();
    return off;
  }, []);

  const providers = AccountService.availableProviders();
  const linked = new Set(account?.linked ?? []);
  const notLinked = providers.filter(p => !linked.has(p));
  const isLinked = linked.size > 0;

  const run = async (p: Provider) => {
    setBusy(p);
    try {
      await linkWithDialogs(p);
    } finally {
      setBusy(null);
    }
  };

  const confirmDelete = () =>
    Alert.alert(
      'Delete your account?',
      'This permanently deletes your player, gems, unlocked stories and saved progress on every phone. It cannot be undone.' +
        (isLinked
          ? ''
          : '\n\nIf you just want to move to a new phone, link an account instead.'),
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () =>
            Alert.alert('Are you sure?', 'Everything will be gone for good.', [
              { text: 'Keep my account', style: 'cancel' },
              {
                text: 'Delete for good',
                style: 'destructive',
                onPress: async () => {
                  setBusy('delete');
                  const r = await AccountService.deleteAccount();
                  setBusy(null);
                  Alert.alert(
                    r.ok ? 'Account deleted' : 'Not deleted',
                    r.ok
                      ? 'This phone now starts fresh as a new reader.'
                      : r.message,
                  );
                },
              },
            ]),
        },
      ],
    );

  const button = (p: Provider) => {
    if (p === 'apple') {
      return (
        <View
          key={p}
          style={styles.buttonWrap}
          pointerEvents={busy ? 'none' : 'auto'}
        >
          <AppleButton
            buttonStyle={
              isDarkMode ? AppleButton.Style.WHITE : AppleButton.Style.BLACK
            }
            buttonType={AppleButton.Type.CONTINUE}
            cornerRadius={12}
            style={styles.appleButton}
            onPress={() => void run('apple')}
          />
        </View>
      );
    }
    const Icon = p === 'gamecenter' ? Gamepad2 : UserRound;
    return (
      <TouchableOpacity
        key={p}
        accessibilityRole="button"
        accessibilityLabel={`Continue with ${PROVIDER_NAMES[p]}`}
        disabled={!!busy}
        onPress={() => void run(p)}
        style={[
          styles.providerButton,
          { borderColor: theme.border, backgroundColor: theme.surfaceElevated },
        ]}
      >
        {busy === p ? (
          <ActivityIndicator size="small" color={theme.accent} />
        ) : (
          <Icon size={18} color={theme.textPrimary} strokeWidth={2.2} />
        )}
        <Text style={[styles.providerText, { color: theme.textPrimary }]}>
          Continue with {PROVIDER_NAMES[p]}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View
      style={[
        styles.section,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>
        Your account
      </Text>

      <View style={[styles.row, { borderTopColor: theme.border }]}>
        <View style={[styles.iconWrap, { backgroundColor: theme.accentSoft }]}>
          <IdCard size={18} color={theme.accent} strokeWidth={2.2} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>
            Player ID
          </Text>
          <Text
            selectable
            style={[styles.playerId, { color: theme.textPrimary }]}
            accessibilityLabel={`Player ID ${
              account?.playerId.split('').join(' ') ?? 'loading'
            }`}
          >
            {account?.playerId ?? '…'}
          </Text>
        </View>
        {account && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Share Player ID"
            onPress={() =>
              void Share.share({
                message: `My Elsewise Player ID: ${account.playerId}`,
              })
            }
            style={[
              styles.iconButton,
              { backgroundColor: theme.surfaceElevated },
            ]}
          >
            <Share2 size={18} color={theme.textSecondary} strokeWidth={2.2} />
          </TouchableOpacity>
        )}
      </View>

      {isLinked ? (
        <View style={[styles.row, { borderTopColor: theme.border }]}>
          <View
            style={[styles.iconWrap, { backgroundColor: theme.accentSoft }]}
          >
            <CloudCheck size={18} color={theme.success} strokeWidth={2.2} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: theme.textPrimary }]}>
              Linked to{' '}
              {[...linked].map(p => PROVIDER_NAMES[p] ?? p).join(' and ')}
            </Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              {savedAgo(account?.cloudSavedAt ?? null)}. Sign in with it on a
              new phone to get everything back.
            </Text>
          </View>
        </View>
      ) : (
        <View style={[styles.callout, { borderTopColor: theme.border }]}>
          <View style={styles.calloutHead}>
            <ShieldCheck size={18} color={theme.accent} strokeWidth={2.2} />
            <Text style={[styles.title, { color: theme.textPrimary }]}>
              Keep your progress safe
            </Text>
          </View>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            {providers.length
              ? "You're reading as a guest. Link an account so your stories and gems are never lost, even if you change phones."
              : "You're reading as a guest."}
          </Text>
        </View>
      )}

      {notLinked.length > 0 && (
        <View style={styles.buttons}>
          {isLinked && (
            <Text style={[styles.alsoLink, { color: theme.textMuted }]}>
              Also link
            </Text>
          )}
          {notLinked.map(button)}
        </View>
      )}

      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Delete account"
        disabled={!!busy}
        onPress={confirmDelete}
        style={[styles.deleteRow, { borderTopColor: theme.border }]}
      >
        {busy === 'delete' ? (
          <ActivityIndicator size="small" color={theme.danger} />
        ) : (
          <Trash2 size={18} color={theme.danger} strokeWidth={2} />
        )}
        <Text style={[styles.deleteText, { color: theme.danger }]}>
          Delete account
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 20,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 60,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 13 },
  playerId: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  title: { fontSize: 16, fontWeight: '700', flexShrink: 1 },
  subtitle: { fontSize: 13, lineHeight: 19, marginTop: 4 },
  callout: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  calloutHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  buttons: { paddingHorizontal: 16, paddingBottom: 14, gap: 10 },
  alsoLink: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 4,
  },
  buttonWrap: { height: 48 },
  appleButton: { width: '100%', height: 48 },
  providerButton: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  providerText: { fontSize: 16, fontWeight: '600' },
  deleteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 52,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  deleteText: { fontSize: 16, fontWeight: '600' },
});
