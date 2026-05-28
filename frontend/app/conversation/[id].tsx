import { useCallback, useEffect, useState } from 'react';
import {
  View, Text, ScrollView, ActivityIndicator, TextInput,
  Pressable, StyleSheet, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme, categoryAccent, type CategoryKey } from '../../lib/theme';
import { api } from '../../lib/api';
import type { Message } from '../../lib/types';
import { Header } from '../../components/Header';
import { OtpCard } from '../../components/OtpCard';
import { TransactionCard } from '../../components/TransactionCard';
import { QuickActions } from '../../components/QuickActions';

export default function ConversationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [msg, setMsg] = useState<Message | null>(null);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const [thread, setThread] = useState<Message[]>([]);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      const m = await api.getMessage(id);
      setMsg(m);
      // Mark as read on open (mirrors Samsung Messages behavior).
      if (!m.read) {
        api.markRead(id).then((updated) => setMsg(updated)).catch(() => {});
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const onMarkRead = async () => {
    if (!msg || msg.read) return;
    const updated = await api.markRead(msg.id);
    setMsg(updated);
  };

  const onDelete = () => {
    if (!msg) return;
    Alert.alert(
      'Delete message?',
      `From ${msg.sender}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete', style: 'destructive',
          onPress: async () => {
            await api.deleteMessage(msg.id);
            router.back();
          },
        },
      ],
    );
  };

  const onSendReply = async () => {
    if (!msg || !reply.trim()) return;
    setSending(true);
    try {
      const out = await api.reply(msg.id, reply.trim());
      setThread((prev) => [...prev, out]);
      setReply('');
      // Refresh to update read state on the original.
      const refreshed = await api.getMessage(msg.id);
      setMsg(refreshed);
    } finally {
      setSending(false);
    }
  };

  if (loading || !msg) {
    return (
      <View style={styles.root}>
        <Header title="Loading…" onBack={() => router.back()} />
        <ActivityIndicator color={theme.color.text} style={{ marginTop: 40 }} />
      </View>
    );
  }

  const accent = categoryAccent[msg.category as CategoryKey];
  const ts = new Date(msg.timestamp).toLocaleString();

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
    >
      <Header
        title={msg.sender}
        subtitle={ts}
        onBack={() => router.back()}
      />

      <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
        {msg.category === 'otp' && msg.otp_code ? (
          <OtpCard code={msg.otp_code} timestamp={msg.timestamp} />
        ) : null}

        {msg.category === 'transaction' && msg.amount != null ? (
          <TransactionCard
            amount={msg.amount}
            direction={msg.direction}
            merchant={msg.merchant}
            category={msg.expense_category}
          />
        ) : null}

        <View style={[styles.bubble, { borderColor: accent }]}>
          <Text style={styles.bubbleMeta}>
            {msg.category.toUpperCase()}
          </Text>
          <Text style={styles.bubbleBody} selectable>
            {msg.body}
          </Text>
        </View>

        {thread.map((t) => (
          <View key={t.id} style={[styles.bubble, styles.outBubble]}>
            <Text style={styles.bubbleMeta}>YOU · {new Date(t.timestamp).toLocaleTimeString()}</Text>
            <Text style={styles.bubbleBody}>{t.body}</Text>
          </View>
        ))}

        <QuickActions
          read={msg.read}
          onReply={() => { /* focus is implicit via input below */ }}
          onMarkRead={onMarkRead}
          onDelete={onDelete}
        />

        <Text style={styles.hint}>
          These are the same actions exposed inline on the lockscreen
          notification (Reply / Mark read / Delete).
        </Text>
      </ScrollView>

      <View style={[styles.replyBar, { paddingBottom: insets.bottom + 8 }]}>
        <TextInput
          value={reply}
          onChangeText={setReply}
          placeholder="Type a reply…"
          placeholderTextColor={theme.color.textDim}
          style={styles.replyInput}
          multiline
        />
        <Pressable
          onPress={onSendReply}
          disabled={!reply.trim() || sending}
          style={[styles.sendBtn, (!reply.trim() || sending) && { opacity: 0.5 }]}
        >
          <Text style={styles.sendText}>Send</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.color.bg },
  bubble: {
    marginHorizontal: 16, marginTop: 8, padding: 14,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.color.surface,
    borderWidth: 1, borderLeftWidth: 3,
    gap: 6,
  },
  outBubble: {
    borderColor: theme.color.border, borderLeftColor: theme.color.accent,
    backgroundColor: theme.color.surfaceAlt,
    alignSelf: 'flex-end', maxWidth: '88%',
  },
  bubbleMeta: { ...theme.font.micro, color: theme.color.textDim },
  bubbleBody: { color: theme.color.text, ...theme.font.body, lineHeight: 22 },
  hint: {
    color: theme.color.textDim, fontSize: 12, textAlign: 'center',
    paddingHorizontal: 24, marginTop: 16,
  },
  replyBar: {
    flexDirection: 'row', alignItems: 'flex-end', gap: 8,
    paddingHorizontal: 12, paddingTop: 8,
    borderTopWidth: 1, borderTopColor: theme.color.border,
    backgroundColor: theme.color.bg,
  },
  replyInput: {
    flex: 1, minHeight: 40, maxHeight: 120,
    paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.color.surface,
    borderWidth: 1, borderColor: theme.color.border,
    color: theme.color.text, ...theme.font.body,
  },
  sendBtn: {
    paddingHorizontal: 18, height: 40, borderRadius: theme.radius.pill,
    backgroundColor: theme.color.accent, alignItems: 'center', justifyContent: 'center',
  },
  sendText: { color: theme.color.onAccent, fontWeight: '700' },
});
