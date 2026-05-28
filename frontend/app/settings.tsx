import { useCallback, useEffect, useState } from 'react';
import {
  View, Text, ScrollView, ActivityIndicator, Alert, StyleSheet,
} from 'react-native';
import { theme } from '../lib/theme';
import { api, apiBase } from '../lib/api';
import type { Preferences } from '../lib/types';
import { Header } from '../components/Header';
import { ToggleRow, ActionRow, SectionLabel } from '../components/SettingRow';

export default function SettingsScreen() {
  const [prefs, setPrefs] = useState<Preferences | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<'cleanup' | 'reseed' | null>(null);

  const load = useCallback(async () => {
    setPrefs(await api.prefs());
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const update = async (patch: Partial<Preferences>) => {
    if (!prefs) return;
    const next = { ...prefs, ...patch };
    setPrefs(next); // optimistic
    try { await api.setPrefs(next); } catch { setPrefs(prefs); }
  };

  const onCleanup = () => {
    Alert.alert(
      'Run OTP cleanup now?',
      'Permanently deletes OTP messages older than the retention window.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Run cleanup',
          style: 'destructive',
          onPress: async () => {
            setBusy('cleanup');
            try {
              const res = await api.cleanupOtp();
              Alert.alert('Cleanup complete', `${res.deleted} OTP(s) deleted.`);
            } finally {
              setBusy(null);
            }
          },
        },
      ],
    );
  };

  const onReseed = () => {
    Alert.alert(
      'Reseed demo data?',
      'Wipes the inbox and re-inserts the 21 demo messages.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reseed',
          style: 'destructive',
          onPress: async () => {
            setBusy('reseed');
            try {
              const res = await api.reseed();
              Alert.alert('Reseeded', `${res.inserted} messages inserted.`);
            } finally {
              setBusy(null);
            }
          },
        },
      ],
    );
  };

  if (loading || !prefs) {
    return (
      <View style={styles.root}>
        <Header title="Settings" />
        <ActivityIndicator color={theme.color.text} style={{ marginTop: 40 }} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Header title="Settings" subtitle="Behavior, retention, and demo controls" />
      <ScrollView contentContainerStyle={{ paddingBottom: 140 }}>
        <SectionLabel>Privacy & retention</SectionLabel>
        <ToggleRow
          title="Auto-delete OTPs"
          subtitle={`Removes one-time codes older than ${prefs.otp_retention_days} days`}
          value={prefs.auto_delete_otp}
          onValueChange={(v) => update({ auto_delete_otp: v })}
        />
        <ActionRow
          title="Run OTP cleanup now"
          subtitle="Apply the retention policy immediately"
          cta="Run"
          danger
          busy={busy === 'cleanup'}
          onPress={onCleanup}
        />

        <SectionLabel>Smart features</SectionLabel>
        <ToggleRow
          title="Smart categorization"
          subtitle="Classify SMS into OTP, Transactions, Marketing, Personal"
          value={prefs.smart_categorization}
          onValueChange={(v) => update({ smart_categorization: v })}
        />
        <ToggleRow
          title="Rich notifications"
          subtitle="Show Reply / Mark read / Delete inline on the lockscreen"
          value={prefs.rich_notifications}
          onValueChange={(v) => update({ rich_notifications: v })}
        />

        <SectionLabel>Demo</SectionLabel>
        <ActionRow
          title="Reseed demo data"
          subtitle="Restore the 21 demo SMS for the Inbox & Expenses"
          cta="Reseed"
          busy={busy === 'reseed'}
          onPress={onReseed}
        />

        <SectionLabel>About</SectionLabel>
        <View style={styles.about}>
          <Text style={styles.aboutLine}>Messages+  ·  v0.1.0</Text>
          <Text style={styles.aboutDim}>API: {apiBase}</Text>
          <Text style={styles.aboutDim}>
            On a real device, full notification-panel features (lockscreen reply,
            mark read, delete) require Messages+ to be set as the default SMS app.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.color.bg },
  about: {
    paddingHorizontal: 16, paddingVertical: 14, gap: 6,
    backgroundColor: theme.color.surface,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme.color.borderSoft,
  },
  aboutLine: { ...theme.font.bodyStrong, color: theme.color.text },
  aboutDim: { ...theme.font.small, color: theme.color.textMuted, lineHeight: 18 },
});
