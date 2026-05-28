import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../lib/theme';
import { formatINR } from '../lib/format';

export function TransactionCard({
  amount,
  direction,
  merchant,
  category,
}: {
  amount: number;
  direction?: 'debit' | 'credit' | null;
  merchant?: string | null;
  category?: string | null;
}) {
  const isCredit = direction === 'credit';
  const sign = isCredit ? '+' : '−';
  const accent = isCredit ? theme.color.success : theme.color.transaction;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.dot, { backgroundColor: accent }]} />
        <Text style={[styles.label, { color: accent }]}>
          {isCredit ? 'MONEY IN' : 'MONEY OUT'}
        </Text>
      </View>

      <Text style={styles.amount}>
        <Text style={[styles.sign, { color: accent }]}>{sign}</Text>
        {formatINR(amount)}
      </Text>

      <View style={styles.metaRow}>
        {merchant ? (
          <View style={styles.metaCol}>
            <Text style={styles.metaLabel}>MERCHANT</Text>
            <Text style={styles.metaValue}>{merchant}</Text>
          </View>
        ) : null}
        {category ? (
          <View style={styles.metaCol}>
            <Text style={styles.metaLabel}>CATEGORY</Text>
            <Text style={styles.metaValue}>{category}</Text>
          </View>
        ) : null}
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
    gap: 12,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  label: { ...theme.font.micro },
  amount: {
    color: theme.color.text,
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  sign: { fontSize: 36, fontWeight: '800' },
  metaRow: { flexDirection: 'row', gap: 24, marginTop: 4 },
  metaCol: { gap: 2 },
  metaLabel: { ...theme.font.micro, color: theme.color.textDim },
  metaValue: { ...theme.font.bodyStrong, color: theme.color.text },
});
