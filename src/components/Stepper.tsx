import { Pressable, StyleSheet, Text, View } from 'react-native';

import { h } from '@/lib/format';
import { colors, fonts } from '@/theme/tokens';

export function Stepper({ minutos, onChange, labelMenos, labelMais }: { minutos: number; onChange: (delta: number) => void; labelMenos: string; labelMais: string }) {
  return (
    <View style={styles.row}>
      <Pressable accessibilityRole="button" accessibilityLabel={labelMenos} hitSlop={8} onPress={() => onChange(-15)} style={styles.btn}>
        <Text style={styles.sign}>−</Text>
      </Pressable>
      <Text style={styles.value}>{h(minutos)}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={labelMais} hitSlop={8} onPress={() => onChange(15)} style={styles.btn}>
        <Text style={styles.sign}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  btn: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: colors.ink12, backgroundColor: colors.bgCard, alignItems: 'center', justifyContent: 'center' },
  sign: { fontFamily: fonts.inter600, fontSize: 18, color: colors.ink60, lineHeight: 20 },
  value: { fontFamily: fonts.nunito800, fontSize: 17, color: colors.greenInk, minWidth: 52, textAlign: 'center' },
});
