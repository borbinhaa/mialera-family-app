import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/theme/tokens';

/** Linha de lista dentro de cartão: rótulo à esquerda, valor ou controle à direita. */
export function Row({ label, value, right, onPress, first }: { label: string; value?: string; right?: ReactNode; onPress?: () => void; first?: boolean }) {
  const content = (
    <View style={[styles.row, !first && styles.border]}>
      <Text style={styles.label} numberOfLines={1}>{label}</Text>
      {right ?? (value ? <Text style={styles.value}>{value}{onPress ? ' ›' : ''}</Text> : null)}
    </View>
  );
  return onPress ? (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => pressed && { opacity: 0.7 }}>
      {content}
    </Pressable>
  ) : (
    content
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  border: { borderTopWidth: 1, borderTopColor: colors.ink08 },
  label: { flex: 1, fontFamily: fonts.inter500, fontSize: 14, color: colors.ink },
  value: { fontFamily: fonts.inter600, fontSize: 13, color: colors.ink60 },
});
