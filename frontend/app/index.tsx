import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View, FlatList, RefreshControl, ActivityIndicator, Alert,
  Pressable, Text, StyleSheet,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { theme, type CategoryKey } from '../lib/theme';
import { api } from '../lib/api';
import type { Message, CategoryCount } from '../lib/types';
import { Header } from '../components/Header';
import { SearchBar } from '../components/SearchBar';
import { PillTabs } from '../components/PillTabs';
import { MessageRow } from '../components/MessageRow';
import { SwipeRow } from '../components/SwipeRow';
import { Empty } from '../components/Empty';

export default function InboxScreen() {
  const router = useRouter();
  const [active, setActive] = useState<CategoryKey>('all');
  const [q, setQ] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [counts, setCounts] = useState<CategoryCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const [msgs, cs] = await Promise.all([
        api.listMessages({
          category: active === 'all' ? undefined : active,
          q: q || undefined,
        }),
        api.counts(),
      ]);
      setMessages(msgs);
      setCounts(cs);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [active, q]);

  useEffect(() => { load(); }, [load]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onDelete = useCallback(async (id: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
    try { await api.deleteMessage(id); } catch { load(); }
  }, [load]);

  const confirmDelete = useCallback((m: Message) => {
    Alert.alert(
      'Delete message?',
      `From ${m.sender}`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDelete(m.id) },
      ],
    );
  }, [onDelete]);

  const subtitle = useMemo(() => {
    const total = counts.find((c) => c.category === 'all');
    if (!total) return undefined;
    return total.unread > 0
      ? `${total.unread} unread of ${total.count}`
      : `${total.count} messages`;
  }, [counts]);

  return (
    <View style={styles.root}>
      <Header
        title="Messages+"
        subtitle={subtitle}
        right={
          <Pressable
            onPress={() => router.push('/notifications')}
            style={styles.headerBtn}
            hitSlop={8}
          >
            <Text style={styles.headerBtnText}>◐</Text>
          </Pressable>
        }
      />
      <SearchBar value={q} onChange={setQ} />
      <PillTabs active={active} counts={counts} onChange={setActive} />

      {error ? (
        <View style={styles.error}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={load}><Text style={styles.retry}>Retry</Text></Pressable>
        </View>
      ) : null}

      {loading ? (
        <ActivityIndicator color={theme.color.text} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{ paddingBottom: 120 }}
          renderItem={({ item }) => (
            <SwipeRow onDelete={() => onDelete(item.id)}>
              <MessageRow
                message={item}
                onPress={() => router.push(`/conversation/${item.id}`)}
                onLongPress={() => confirmDelete(item)}
              />
            </SwipeRow>
          )}
          ListEmptyComponent={
            <Empty
              title="No messages"
              subtitle={
                q
                  ? `No matches for "${q}"`
                  : 'Try the Settings tab to reseed demo data.'
              }
            />
          }
          refreshControl={
            <RefreshControl
              tintColor={theme.color.text}
              refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); load(); }}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.color.bg },
  headerBtn: {
    width: 36, height: 36, borderRadius: 18,
    borderWidth: 1, borderColor: theme.color.border,
    alignItems: 'center', justifyContent: 'center',
  },
  headerBtnText: { color: theme.color.text, fontSize: 16 },
  error: {
    margin: 16, padding: 12, borderRadius: theme.radius.md,
    backgroundColor: theme.color.surface,
    borderWidth: 1, borderColor: theme.color.danger,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  errorText: { color: theme.color.text, flex: 1, fontSize: 13 },
  retry: { color: theme.color.danger, fontWeight: '700', fontSize: 13 },
});
