import { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { theme } from '../lib/theme';
import { api } from '../lib/api';
import type { Message } from '../lib/types';
import { Header } from '../components/Header';
import { NotificationCard } from '../components/NotificationCard';
import { Empty } from '../components/Empty';

/**
 * Notification Panel demo. Renders unread messages as Android rich
 * notifications with inline Reply / Mark read / Delete actions —
 * the same affordances Android exposes on the lockscreen.
 */
export default function NotificationsScreen() {
  const router = useRouter();
  const [items, setItems] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const all = await api.listMessages({});
    // Show unread first (the panel is always "what you haven't seen yet").
    const sorted = [...all].sort((a, b) => Number(a.read) - Number(b.read));
    setItems(sorted.filter((m) => !m.read).slice(0, 8));
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onReply = async (id: string, body: string) => {
    await api.reply(id, body);
    setItems((prev) => prev.filter((m) => m.id !== id));
  };

  const onMarkRead = async (id: string) => {
    await api.markRead(id);
    setItems((prev) => prev.filter((m) => m.id !== id));
  };

  const onDelete = async (id: string) => {
    await api.deleteMessage(id);
    setItems((prev) => prev.filter((m) => m.id !== id));
  };

  return (
    <View style={styles.root}>
      <Header
        title="Notification Panel"
        subtitle="A live preview of how Android renders Messages+"
        onBack={() => router.back()}
      />

      <View style={styles.lock}>
        <Text style={styles.lockTime}>9:41</Text>
        <Text style={styles.lockDate}>Thursday, 28 May</Text>
        <View style={styles.lockHairline} />
      </View>

      {loading ? (
        <ActivityIndicator color={theme.color.text} style={{ marginTop: 40 }} />
      ) : items.length === 0 ? (
        <Empty
          title="No new notifications"
          subtitle="Reseed demo data from Settings to see lockscreen previews."
        />
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 140, paddingTop: 4 }}>
          {items.map((m) => (
            <NotificationCard
              key={m.id}
              message={m}
              onReply={(body) => onReply(m.id, body)}
              onMarkRead={() => onMarkRead(m.id)}
              onDelete={() => onDelete(m.id)}
            />
          ))}
          <Text style={styles.footnote}>
            On a real device installed as the default SMS app, these same
            Reply / Mark read / Delete actions appear on the lockscreen and in
            the pull-down shade — no need to open the app.
          </Text>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.color.bg },
  lock: { paddingHorizontal: 16, paddingBottom: 14, alignItems: 'center', gap: 2 },
  lockTime: { color: theme.color.text, fontSize: 56, fontWeight: '200', letterSpacing: -2 },
  lockDate: { color: theme.color.textMuted, fontSize: 13, marginTop: -4 },
  lockHairline: {
    width: 60, height: 1, backgroundColor: theme.color.border, marginTop: 14,
  },
  footnote: {
    color: theme.color.textDim, fontSize: 12, lineHeight: 18,
    paddingHorizontal: 28, textAlign: 'center', marginTop: 20,
  },
});
