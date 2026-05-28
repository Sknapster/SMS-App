import { Pressable, ScrollView, Text, View, StyleSheet } from 'react-native';
import { categoryLabel, theme, type CategoryKey } from '../lib/theme';
import type { CategoryCount } from '../lib/types';

const ORDER: CategoryKey[] = ['all', 'otp', 'transaction', 'marketing', 'personal'];

export function PillTabs({
  active,
  counts,
  onChange,
}: {
  active: CategoryKey;
  counts: CategoryCount[];
  onChange: (k: CategoryKey) => void;
}) {
  const map = new Map(counts.map((c) => [c.category, c]));

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {ORDER.map((k) => {
        const c = map.get(k);
        const isActive = active === k;
        const unread = c?.unread ?? 0;
        return (
          <Pressable
            key={k}
            onPress={() => onChange(k)}
            style={[styles.pill, isActive && styles.pillActive]}
          >
            <Text style={[styles.label, isActive && styles.labelActive]}>
              {categoryLabel[k]}
            </Text>
            {unread > 0 ? (
              <View style={[styles.badge, isActive && styles.badgeActive]}>
                <Text
                  style={[styles.badgeText, isActive && styles.badgeTextActive]}
                >
                  {unread}
                </Text>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    height: 36,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.color.border,
    backgroundColor: theme.color.surface,
  },
  pillActive: { backgroundColor: theme.color.accent, borderColor: theme.color.accent },
  label: { color: theme.color.textMuted, ...theme.font.bodyStrong, fontSize: 13 },
  labelActive: { color: theme.color.onAccent },
  badge: {
    minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 5,
    backgroundColor: theme.color.surfaceAlt, alignItems: 'center', justifyContent: 'center',
  },
  badgeActive: { backgroundColor: theme.color.onAccent },
  badgeText: { color: theme.color.text, fontSize: 11, fontWeight: '700' },
  badgeTextActive: { color: theme.color.accent },
});
