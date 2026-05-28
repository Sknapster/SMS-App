import { View, TextInput, Pressable, Text, StyleSheet } from 'react-native';
import { theme } from '../lib/theme';

export function SearchBar({
  value,
  onChange,
}: {
  value: string;
  onChange: (s: string) => void;
}) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.icon}>⌕</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder="Search messages, sender, OTP…"
        placeholderTextColor={theme.color.textDim}
        style={styles.input}
        returnKeyType="search"
        autoCapitalize="none"
      />
      {value.length > 0 ? (
        <Pressable onPress={() => onChange('')} hitSlop={8}>
          <Text style={styles.clear}>×</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: 16, marginBottom: 4,
    paddingHorizontal: 14, height: 44,
    borderRadius: theme.radius.md,
    backgroundColor: theme.color.surface,
    borderWidth: 1, borderColor: theme.color.border,
    gap: 10,
  },
  icon: { color: theme.color.textMuted, fontSize: 16 },
  input: { flex: 1, color: theme.color.text, ...theme.font.body, paddingVertical: 0 },
  clear: { color: theme.color.textMuted, fontSize: 22, paddingHorizontal: 4 },
});
