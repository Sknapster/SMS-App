import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../lib/theme';

export function Empty({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.glyph}><Text style={styles.glyphText}>·</Text></View>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.sub}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingTop: 80, paddingHorizontal: 32, alignItems: 'center', gap: 8 },
  glyph: {
    width: 56, height: 56, borderRadius: 28,
    borderWidth: 1, borderColor: theme.color.border,
    alignItems: 'center', justifyContent: 'center', marginBottom: 8,
  },
  glyphText: { color: theme.color.textDim, fontSize: 28, lineHeight: 28 },
  title: { ...theme.font.h3, color: theme.color.text, textAlign: 'center' },
  sub: { ...theme.font.small, color: theme.color.textMuted, textAlign: 'center' },
});
