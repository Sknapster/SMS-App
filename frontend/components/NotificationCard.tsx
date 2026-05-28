import { useState } from 'react';
import {
  View, Text, Pressable, TextInput, StyleSheet, Animated,
} from 'react-native';
import { theme } from '../lib/theme';
import { formatINR, formatRelative } from '../lib/format';
import type { Message } from '../lib/types';

/**
 * Visual reproduction of an Android rich notification — the same UI Android
 * renders on the lockscreen / notification shade for SMS.
 *
 * Inline actions: Reply (inline RemoteInput), Mark read, Delete.
 */
export function NotificationCard({
  message,
  onReply,
  onMarkRead,
  onDelete,
}: {
  message: Message;
  onReply: (body: string) => Promise<void> | void;
  onMarkRead: () => void;
  onDelete: () => void;
}) {
  const [showReply, setShowReply] = useState(false);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const fade = useState(new Animated.Value(1))[0];

  const dismiss = () => {
    Animated.timing(fade, {
      toValue: 0, duration: 220, useNativeDriver: true,
    }).start(() => onDelete());
  };

  const send = async () => {
    if (!text.trim()) return;
    setSending(true);
    try {
      await onReply(text.trim());
      setText('');
      setShowReply(false);
    } finally {
      setSending(false);
    }
  };

  const summary = summaryFor(message);

  return (
    <Animated.View style={[styles.card, { opacity: fade }]}>
      <View style={styles.headerRow}>
        <View style={styles.appBadge}>
          <Text style={styles.appBadgeText}>M+</Text>
        </View>
        <Text style={styles.appName}>Messages+</Text>
        <Text style={styles.dot}>·</Text>
        <Text style={styles.time}>{formatRelative(message.timestamp)}</Text>
        <View style={{ flex: 1 }} />
        <Pressable hitSlop={8} onPress={dismiss}>
          <Text style={styles.close}>×</Text>
        </Pressable>
      </View>

      <Text style={styles.sender} numberOfLines={1}>{message.sender}</Text>
      <Text style={styles.body} numberOfLines={3}>{summary}</Text>

      {message.category === 'otp' && message.otp_code ? (
        <View style={styles.otpRow}>
          <Text style={styles.otpLabel}>CODE</Text>
          <Text style={styles.otpCode}>{message.otp_code}</Text>
        </View>
      ) : null}

      {showReply ? (
        <View style={styles.replyRow}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Reply"
            placeholderTextColor={theme.color.textDim}
            style={styles.input}
            autoFocus
            onSubmitEditing={send}
          />
          <Pressable
            disabled={!text.trim() || sending}
            onPress={send}
            style={[styles.sendBtn, (!text.trim() || sending) && { opacity: 0.5 }]}
          >
            <Text style={styles.sendText}>SEND</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.actions}>
          <Action label="Reply" onPress={() => setShowReply(true)} />
          <Divider />
          <Action label="Mark read" onPress={onMarkRead} disabled={message.read} />
          <Divider />
          <Action label="Delete" danger onPress={dismiss} />
        </View>
      )}
    </Animated.View>
  );
}

function summaryFor(m: Message): string {
  if (m.category === 'otp' && m.otp_code) {
    return `Your verification code is ${m.otp_code}. Tap COPY in the app.`;
  }
  if (m.category === 'transaction' && m.amount != null) {
    const verb = m.direction === 'credit' ? 'credited to' : 'debited from';
    const where = m.merchant ? ` at ${m.merchant}` : '';
    return `${formatINR(m.amount)} ${verb} your account${where}.`;
  }
  return m.body;
}

function Action({
  label, onPress, danger, disabled,
}: { label: string; onPress: () => void; danger?: boolean; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.actionBtn,
        pressed && !disabled && { backgroundColor: '#2a2a2a' },
      ]}
    >
      <Text
        style={[
          styles.actionLabel,
          danger && { color: '#FF6B6B' },
          disabled && { color: theme.color.textDim },
        ]}
      >
        {label.toUpperCase()}
      </Text>
    </Pressable>
  );
}

const Divider = () => <View style={styles.divider} />;

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 12,
    marginBottom: 10,
    paddingTop: 12,
    paddingHorizontal: 14,
    paddingBottom: 4,
    borderRadius: 22,
    backgroundColor: theme.color.notif,
    overflow: 'hidden',
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  appBadge: {
    width: 18, height: 18, borderRadius: 4,
    backgroundColor: theme.color.text, alignItems: 'center', justifyContent: 'center',
  },
  appBadgeText: { color: theme.color.bg, fontSize: 10, fontWeight: '800' },
  appName: { color: theme.color.notifText, fontSize: 12, fontWeight: '600' },
  dot: { color: theme.color.textDim, fontSize: 12 },
  time: { color: theme.color.textDim, fontSize: 12 },
  close: { color: theme.color.textDim, fontSize: 22, lineHeight: 22, paddingHorizontal: 4 },
  sender: { color: theme.color.notifText, fontSize: 15, fontWeight: '700', marginTop: 6 },
  body: { color: theme.color.notifText, fontSize: 14, lineHeight: 20, marginTop: 2, opacity: 0.95 },
  otpRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    marginTop: 10, paddingVertical: 8, paddingHorizontal: 12,
    borderRadius: 10, backgroundColor: '#000',
  },
  otpLabel: { color: theme.color.otp, fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  otpCode: {
    color: theme.color.text, fontSize: 20, fontWeight: '800',
    letterSpacing: 4, fontVariant: ['tabular-nums'],
  },
  actions: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginTop: 10, marginHorizontal: -14,
    borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#3a3a3a',
  },
  actionBtn: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  actionLabel: { color: '#9ED1FF', fontSize: 12, fontWeight: '700', letterSpacing: 0.6 },
  divider: { width: StyleSheet.hairlineWidth, alignSelf: 'stretch', backgroundColor: '#3a3a3a' },
  replyRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginTop: 10, marginBottom: 10,
    paddingHorizontal: 8, paddingVertical: 6,
    borderRadius: 18, backgroundColor: '#000',
  },
  input: {
    flex: 1, color: theme.color.text, fontSize: 14, paddingHorizontal: 6,
  },
  sendBtn: {
    paddingHorizontal: 14, height: 30, borderRadius: 15,
    backgroundColor: '#9ED1FF', alignItems: 'center', justifyContent: 'center',
  },
  sendText: { color: '#000', fontWeight: '800', fontSize: 11, letterSpacing: 0.5 },
});
