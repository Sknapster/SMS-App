import { Pressable, Text, View, StyleSheet } from 'react-native';
import { theme, categoryAccent, type CategoryKey } from '../lib/theme';
import { formatRelative, formatINR } from '../lib/format';
import type { Message } from '../lib/types';

export function MessageRow({
  message,
  onPress,
  onLongPress,
}: {
  message: Message;
  onPress: () => void;
  onLongPress: () => void;
}) {
  const accent = categoryAccent[message.category as CategoryKey];
  const initial = message.sender.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase() || '·';
  const preview = previewLine(message);

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      android_ripple={{ color: theme.color.surfaceAlt }}
      style={styles.row}
    >
      <View style={[styles.avatar, { borderColor: accent }]}>
        <Text style={[styles.avatarText, { color: accent }]}>{initial}</Text>
      </View>
      <View style={styles.content}>
        <View style={styles.topLine}>
          <Text
            style={[styles.sender, !message.read && styles.unreadText]}
            numberOfLines={1}
          >
            {message.sender}
          </Text>
          <Text style={styles.time}>{formatRelative(message.timestamp)}</Text>
        </View>
        <View style={styles.bottomLine}>
          <Text
            style={[styles.preview, !message.read && styles.previewUnread]}
            numberOfLines={1}
          >
            {preview}
          </Text>
          {!message.read ? <View style={[styles.dot, { backgroundColor: accent }]} /> : null}
        </View>
        <View style={styles.tagRow}>
          <CategoryChip category={message.category as CategoryKey} />
          {message.expense_category ? (
            <Chip label={message.expense_category} muted />
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

function previewLine(m: Message): string {
  if (m.category === 'otp' && m.otp_code) return `Code · ${m.otp_code}`;
  if (m.category === 'transaction' && m.amount != null) {
    const sign = m.direction === 'credit' ? '+' : '−';
    return `${sign}${formatINR(m.amount)}${m.merchant ? ' · ' + m.merchant : ''}`;
  }
  return m.body;
}

function CategoryChip({ category }: { category: CategoryKey }) {
  const accent = categoryAccent[category];
  const label =
    category === 'otp' ? 'OTP'
    : category === 'transaction' ? 'TXN'
    : category === 'marketing' ? 'PROMO'
    : 'CHAT';
  return (
    <View style={[styles.chip, { borderColor: accent }]}>
      <View style={[styles.chipDot, { backgroundColor: accent }]} />
      <Text style={[styles.chipText, { color: accent }]}>{label}</Text>
    </View>
  );
}

function Chip({ label, muted }: { label: string; muted?: boolean }) {
  return (
    <View style={[styles.chip, muted && { borderColor: theme.color.border }]}>
      <Text
        style={[styles.chipText, muted && { color: theme.color.textMuted }]}
      >
        {label.toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.color.borderSoft,
  },
  avatar: {
    width: 44, height: 44, borderRadius: 22,
    borderWidth: 1.5, alignItems: 'center', justifyContent: 'center',
    backgroundColor: theme.color.surface,
  },
  avatarText: { fontSize: 14, fontWeight: '700' },
  content: { flex: 1, gap: 4 },
  topLine: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  sender: { ...theme.font.bodyStrong, color: theme.color.text, flex: 1 },
  unreadText: { color: theme.color.text },
  time: { ...theme.font.small, color: theme.color.textDim },
  bottomLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  preview: { ...theme.font.body, color: theme.color.textMuted, flex: 1 },
  previewUnread: { color: theme.color.text, fontWeight: '500' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  tagRow: { flexDirection: 'row', gap: 6, marginTop: 2 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 7, paddingVertical: 2, borderRadius: 4,
    borderWidth: 1, borderColor: theme.color.border,
  },
  chipDot: { width: 5, height: 5, borderRadius: 3 },
  chipText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.6 },
});
