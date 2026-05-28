import { View, Text, Switch, Pressable, StyleSheet } from 'react-native';
import { theme } from '../lib/theme';

export function ToggleRow({
  title, subtitle, value, onValueChange, disabled,
}: {
  title: string;
  subtitle?: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <View style={[styles.row, disabled && { opacity: 0.5 }]}>
      <View style={styles.left}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.sub}>{subtitle}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: theme.color.surfaceAlt, true: theme.color.text }}
        thumbColor={value ? theme.color.bg : theme.color.textMuted}
        ios_backgroundColor={theme.color.surfaceAlt}
      />
    </View>
  );
}

export function ActionRow({
  title, subtitle, cta, danger, onPress, busy,
}: {
  title: string;
  subtitle?: string;
  cta: string;
  danger?: boolean;
  onPress: () => void;
  busy?: boolean;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.sub}>{subtitle}</Text> : null}
      </View>
      <Pressable
        onPress={onPress}
        disabled={busy}
        style={[
          styles.btn,
          danger ? styles.btnDanger : styles.btnPrimary,
          busy && { opacity: 0.5 },
        ]}
      >
        <Text style={[styles.btnText, danger ? styles.btnTextDanger : styles.btnTextPrimary]}>
          {busy ? '…' : cta}
        </Text>
      </Pressable>
    </View>
  );
}

export function SectionLabel({ children }: { children: string }) {
  return <Text style={styles.section}>{children.toUpperCase()}</Text>;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 14, paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.color.borderSoft,
    backgroundColor: theme.color.surface,
  },
  left: { flex: 1, gap: 2 },
  title: { ...theme.font.bodyStrong, color: theme.color.text },
  sub: { ...theme.font.small, color: theme.color.textMuted },
  section: {
    paddingHorizontal: 16, paddingTop: 24, paddingBottom: 8,
    ...theme.font.micro, color: theme.color.textMuted,
  },
  btn: {
    paddingHorizontal: 14, height: 34, borderRadius: theme.radius.pill,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1,
  },
  btnPrimary: { backgroundColor: theme.color.accent, borderColor: theme.color.accent },
  btnDanger: { backgroundColor: 'transparent', borderColor: theme.color.danger },
  btnText: { fontSize: 13, fontWeight: '700', letterSpacing: 0.3 },
  btnTextPrimary: { color: theme.color.onAccent },
  btnTextDanger: { color: theme.color.danger },
});
