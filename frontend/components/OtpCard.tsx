import { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { theme } from '../lib/theme';
import { daysUntil, isExpired } from '../lib/format';

export function OtpCard({
  code,
  timestamp,
  retentionDays = 30,
}: {
  code: string;
  timestamp: string;
  retentionDays?: number;
}) {
  const [copied, setCopied] = useState(false);
  const expired = isExpired(timestamp, retentionDays);
  const left = daysUntil(timestamp, retentionDays);

  const onCopy = async () => {
    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined') {
        await navigator.clipboard?.writeText(code);
      } else {
        await Clipboard.setStringAsync(code);
      }
    } catch {/* swallow */}
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.dot, { backgroundColor: theme.color.otp }]} />
        <Text style={styles.label}>ONE-TIME CODE</Text>
      </View>

      <View style={styles.codeRow}>
        <Text style={styles.code} selectable>{code}</Text>
        <Pressable onPress={onCopy} style={styles.copyBtn}>
          <Text style={styles.copyText}>{copied ? 'COPIED' : 'COPY'}</Text>
        </Pressable>
      </View>

      <View style={[styles.retention, expired && styles.retentionExpired]}>
        <Text style={[styles.retentionLabel, expired && styles.expiredText]}>
          {expired ? 'EXPIRED · WILL BE AUTO-DELETED' : `AUTO-DELETE IN ${left} DAY${left === 1 ? '' : 'S'}`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    margin: 16,
    padding: 18,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.color.surface,
    borderWidth: 1,
    borderColor: theme.color.border,
    gap: 14,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  label: {
    color: theme.color.otp, ...theme.font.micro,
  },
  codeRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    gap: 16,
  },
  code: {
    color: theme.color.text,
    fontSize: 40,
    fontWeight: '800',
    letterSpacing: 6,
    fontVariant: ['tabular-nums'],
  },
  copyBtn: {
    paddingHorizontal: 14, height: 36, borderRadius: theme.radius.pill,
    backgroundColor: theme.color.accent, alignItems: 'center', justifyContent: 'center',
  },
  copyText: { color: theme.color.onAccent, fontWeight: '700', fontSize: 12, letterSpacing: 0.6 },
  retention: {
    paddingVertical: 8, paddingHorizontal: 12, borderRadius: theme.radius.sm,
    backgroundColor: theme.color.surfaceAlt,
    borderWidth: 1, borderColor: theme.color.border,
  },
  retentionExpired: { borderColor: theme.color.danger },
  retentionLabel: { ...theme.font.micro, color: theme.color.textMuted },
  expiredText: { color: theme.color.danger },
});
