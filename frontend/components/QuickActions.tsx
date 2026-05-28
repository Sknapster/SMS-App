import { View, Pressable, Text, StyleSheet } from 'react-native';
import { theme } from '../lib/theme';

/**
 * The same three actions Android renders inline in the notification shade:
 * Reply / Mark read / Delete. Mirrored here for in-app parity.
 */
export function QuickActions({
  onReply,
  onMarkRead,
  onDelete,
  read,
}: {
  onReply: () => void;
  onMarkRead: () => void;
  onDelete: () => void;
  read: boolean;
}) {
  return (
    <View style={styles.row}>
      <Action label="Reply" icon="↩" onPress={onReply} primary />
      <Action
        label={read ? 'Read' : 'Mark read'}
        icon="✓"
        onPress={onMarkRead}
        disabled={read}
      />
      <Action label="Delete" icon="⌫" onPress={onDelete} danger />
    </View>
  );
}

function Action({
  label, icon, onPress, primary, danger, disabled,
}: {
  label: string; icon: string; onPress: () => void;
  primary?: boolean; danger?: boolean; disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.btn,
        primary && styles.primary,
        danger && styles.danger,
        disabled && styles.disabled,
      ]}
    >
      <Text
        style={[
          styles.icon,
          primary && styles.primaryText,
          danger && styles.dangerText,
          disabled && styles.disabledText,
        ]}
      >
        {icon}
      </Text>
      <Text
        style={[
          styles.label,
          primary && styles.primaryText,
          danger && styles.dangerText,
          disabled && styles.disabledText,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', gap: 8, paddingHorizontal: 16, marginTop: 4,
  },
  btn: {
    flex: 1, height: 44, borderRadius: theme.radius.md,
    backgroundColor: theme.color.surface,
    borderWidth: 1, borderColor: theme.color.border,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6,
  },
  primary: { backgroundColor: theme.color.accent, borderColor: theme.color.accent },
  danger: { borderColor: theme.color.danger },
  disabled: { opacity: 0.5 },
  icon: { color: theme.color.text, fontSize: 14 },
  label: { color: theme.color.text, ...theme.font.bodyStrong, fontSize: 13 },
  primaryText: { color: theme.color.onAccent },
  dangerText: { color: theme.color.danger },
  disabledText: { color: theme.color.textDim },
});
