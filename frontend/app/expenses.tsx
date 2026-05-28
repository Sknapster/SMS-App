import { useCallback, useEffect, useState } from 'react';
import {
  View, Text, ScrollView, ActivityIndicator, Pressable, StyleSheet,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { theme } from '../lib/theme';
import { api } from '../lib/api';
import { formatINR } from '../lib/format';
import type { ExpenseSummary, Message } from '../lib/types';
import { Header } from '../components/Header';
import { CategoryTile } from '../components/CategoryTile';
import { Empty } from '../components/Empty';

export default function ExpensesScreen() {
  const router = useRouter();
  const [summary, setSummary] = useState<ExpenseSummary | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [txns, setTxns] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const [s, t] = await Promise.all([
      api.expenseSummary(),
      api.expenseTransactions(),
    ]);
    setSummary(s);
    setTxns(t);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const filtered = active ? txns.filter((t) => t.expense_category === active) : txns;
  const monthLabel = summary?.month
    ? new Date(summary.month + '-01').toLocaleString(undefined, { month: 'long', year: 'numeric' })
    : '';
  const max = summary?.by_category[0]?.total ?? 1;

  if (loading || !summary) {
    return (
      <View style={styles.root}>
        <Header title="Expenses" />
        <ActivityIndicator color={theme.color.text} style={{ marginTop: 40 }} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Header
        title="Expenses"
        subtitle="Auto-tracked from your bank & UPI SMS"
      />
      <ScrollView contentContainerStyle={{ paddingBottom: 140 }}>
        {/* Monthly total */}
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>{monthLabel.toUpperCase()} · TOTAL SPENT</Text>
          <Text style={styles.totalAmount}>{formatINR(summary.total)}</Text>
          <Text style={styles.totalSub}>
            {summary.transactions} transactions across {summary.by_category.length} categor{summary.by_category.length === 1 ? 'y' : 'ies'}
          </Text>
        </View>

        {/* Bento grid */}
        {summary.by_category.length === 0 ? (
          <Empty
            title="No transactions yet"
            subtitle="Spend SMS will land here automatically once classified."
          />
        ) : (
          <>
            <SectionTitle label="BY CATEGORY" />
            <View style={styles.grid}>
              {summary.by_category.map((c, i) => (
                <CategoryTile
                  key={c.category}
                  category={c.category}
                  amount={c.total}
                  count={c.count}
                  percent={c.total / max}
                  active={active === c.category}
                  span={i === 0 ? 2 : 1}  // featured top-spend tile is wide
                  onPress={() =>
                    setActive((prev) => (prev === c.category ? null : c.category))
                  }
                />
              ))}
            </View>

            <SectionTitle
              label={active ? `${active.toUpperCase()} TRANSACTIONS` : 'ALL TRANSACTIONS'}
              right={
                active ? (
                  <Pressable onPress={() => setActive(null)}>
                    <Text style={styles.clear}>Clear filter</Text>
                  </Pressable>
                ) : null
              }
            />

            {filtered.length === 0 ? (
              <Empty title="No transactions in this category" />
            ) : (
              filtered.map((t) => (
                <TxnRow
                  key={t.id}
                  msg={t}
                  onPress={() => router.push(`/conversation/${t.id}`)}
                />
              ))
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

function SectionTitle({ label, right }: { label: string; right?: React.ReactNode }) {
  return (
    <View style={styles.sectionRow}>
      <Text style={styles.section}>{label}</Text>
      {right}
    </View>
  );
}

function TxnRow({ msg, onPress }: { msg: Message; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.txnRow}>
      <View style={styles.txnLeft}>
        <Text style={styles.txnMerchant} numberOfLines={1}>
          {msg.merchant ?? msg.sender}
        </Text>
        <Text style={styles.txnSub} numberOfLines={1}>
          {msg.expense_category} · {new Date(msg.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
        </Text>
      </View>
      <Text style={styles.txnAmount}>−{formatINR(msg.amount ?? 0)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.color.bg },
  totalCard: {
    margin: 16,
    padding: 20,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.color.surface,
    borderWidth: 1, borderColor: theme.color.border,
    gap: 6,
  },
  totalLabel: { ...theme.font.micro, color: theme.color.textMuted },
  totalAmount: {
    color: theme.color.text, fontSize: 40, fontWeight: '800', letterSpacing: -1,
  },
  totalSub: { ...theme.font.small, color: theme.color.textMuted },
  sectionRow: {
    paddingHorizontal: 16, marginTop: 8, marginBottom: 8,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  section: { ...theme.font.micro, color: theme.color.textMuted },
  clear: { ...theme.font.small, color: theme.color.text, fontWeight: '600' },
  grid: {
    flexDirection: 'row', flexWrap: 'wrap',
    gap: 10, paddingHorizontal: 16, marginBottom: 12,
  },
  txnRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 14, paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.color.borderSoft,
  },
  txnLeft: { flex: 1 },
  txnMerchant: { ...theme.font.bodyStrong, color: theme.color.text },
  txnSub: { ...theme.font.small, color: theme.color.textMuted, marginTop: 2 },
  txnAmount: {
    ...theme.font.bodyStrong, color: theme.color.text,
    fontVariant: ['tabular-nums'],
  },
});
