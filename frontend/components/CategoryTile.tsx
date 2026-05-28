import { Pressable, View, Text, StyleSheet } from 'react-native';
import { theme } from '../lib/theme';
import { formatINR } from '../lib/format';

const ICONS: Record<string, string> = {
  Grocery: '◉',
  Dining: '◐',
  Travel: '◎',
  Utilities: '◍',
  Retail: '◇',
  Entertainment: '◈',
  Bills: '◑',
  Other: '○',
};

export function CategoryTile({
  category, amount, count, percent, active, span = 1, onPress,
}: {
  category: string;
  amount: number;
  count: number;
  percent: number; // 0..1
  active?: boolean;
  span?: 1 | 2;
  onPress: () => void;
}) {
  const pct = Math.max(0.04, Math.min(1, percent));
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.tile,
        span === 2 && styles.tileWide,
        active && styles.tileActive,
      ]}
    >
      <View style={styles.head}>
        <Text style={[styles.icon, active && styles.iconActive]}>
          {ICONS[category] ?? '○'}
        </Text>
        <Text style={[styles.cat, active && styles.catActive]}>
          {category.toUpperCase()}
        </Text>
      </View>

      <Text style={[styles.amount, active && styles.amountActive]}>
        {formatINR(amount)}
      </Text>
      <Text style={[styles.count, active && styles.countActive]}>
        {count} txn{count === 1 ? '' : 's'} · {Math.round(percent * 100)}%
      </Text>

      <View style={styles.barTrack}>
        <View
          style={[
            styles.barFill,
            active && styles.barFillActive,
            { width: `${pct * 100}%` },
          ]}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flexBasis: '48%',
    flexGrow: 1,
    padding: 14,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.color.surface,
    borderWidth: 1,
    borderColor: theme.color.border,
    gap: 8,
    minHeight: 120,
  },
  tileWide: { flexBasis: '100%' },
  tileActive: {
    backgroundColor: theme.color.accent,
    borderColor: theme.color.accent,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  icon: { color: theme.color.textMuted, fontSize: 14 },
  iconActive: { color: theme.color.onAccent },
  cat: { ...theme.font.micro, color: theme.color.textMuted },
  catActive: { color: theme.color.onAccent, opacity: 0.7 },
  amount: { color: theme.color.text, fontSize: 20, fontWeight: '800', letterSpacing: -0.2 },
  amountActive: { color: theme.color.onAccent },
  count: { ...theme.font.small, color: theme.color.textMuted },
  countActive: { color: theme.color.onAccent, opacity: 0.7 },
  barTrack: {
    height: 4, borderRadius: 2,
    backgroundColor: theme.color.surfaceAlt, overflow: 'hidden', marginTop: 4,
  },
  barFill: { height: '100%', backgroundColor: theme.color.text, borderRadius: 2 },
  barFillActive: { backgroundColor: theme.color.onAccent },
});
