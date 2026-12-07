import { StyleSheet, View } from 'react-native';

import { colors } from '@/theme/tokens';

/** Barras da semana. Valores de 0 a 1; acima de `meta` a barra fica areia. */
export function MiniBars({ valores, meta = 0.8, height = 56 }: { valores: number[]; meta?: number; height?: number }) {
  return (
    <View style={[styles.row, { height }]}>
      {valores.map((v, i) => (
        <View key={i} style={[styles.bar, { height: `${Math.max(6, v * 100)}%`, backgroundColor: v > meta ? colors.sandBar : colors.green }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  bar: { flex: 1, borderRadius: 4 },
});
