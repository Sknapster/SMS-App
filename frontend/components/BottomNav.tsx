import { Pressable, View, Text, StyleSheet } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { theme } from '../lib/theme';

type Tab = { key: string; label: string; icon: string; route: string };

const TABS: Tab[] = [
  { key: 'inbox', label: 'Inbox', icon: '✉', route: '/' },
  { key: 'expenses', label: 'Expenses', icon: '◍', route: '/expenses' },
  { key: 'notif', label: 'Notif', icon: '◐', route: '/notifications' },
  { key: 'settings', label: 'Settings', icon: '⚙', route: '/settings' },
];

export function BottomNav() {
  const router = useRouter();
  const path = usePathname();

  // Hide nav inside conversation detail screens.
  if (path.startsWith('/conversation')) return null;

  return (
    <View style={styles.wrap} pointerEvents="box-none">
      <View style={styles.bar}>
        {TABS.map((t) => {
          const active =
            t.route === '/'
              ? path === '/' || path === '/index'
              : path.startsWith(t.route);
          return (
            <Pressable
              key={t.key}
              onPress={() => router.push(t.route as never)}
              style={[styles.tab, active && styles.tabActive]}
              hitSlop={8}
            >
              <Text style={[styles.icon, active && styles.iconActive]}>
                {t.icon}
              </Text>
              {active ? <Text style={styles.label}>{t.label}</Text> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0, right: 0, bottom: 24,
    alignItems: 'center',
  },
  bar: {
    flexDirection: 'row',
    backgroundColor: theme.color.surfaceAlt,
    borderRadius: theme.radius.pill,
    paddingHorizontal: 6,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: theme.color.border,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  tab: {
    minWidth: 46,
    height: 40,
    paddingHorizontal: 14,
    borderRadius: theme.radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  tabActive: {
    backgroundColor: theme.color.accent,
  },
  icon: { color: theme.color.textMuted, fontSize: 16 },
  iconActive: { color: theme.color.onAccent },
  label: { color: theme.color.onAccent, ...theme.font.bodyStrong, fontSize: 13 },
});
