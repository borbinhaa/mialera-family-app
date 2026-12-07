import { Pressable, StyleSheet, Text, View } from 'react-native';

import { h } from '@/lib/format';
import { colors, fonts } from '@/theme/tokens';

type Props = {
  minutos?: number;
  onChange: (delta: number) => void;
  labelMenos: string;
  labelMais: string;
  /** Tamanho do passo (padrão 15 min). */
  passo?: number;
  /** Texto do valor, quando não é tempo (ex.: "11 anos"). */
  texto?: string;
  /** Versão grande, para o valor ser o centro da tela. */
  grande?: boolean;
};

export function Stepper({ minutos, onChange, labelMenos, labelMais, passo = 15, texto, grande }: Props) {
  return (
    <View style={[styles.row, grande && styles.rowG]}>
      <Pressable accessibilityRole="button" accessibilityLabel={labelMenos} hitSlop={8} onPress={() => onChange(-passo)} style={[styles.btn, grande && styles.btnG]}>
        <Text style={styles.sign}>−</Text>
      </Pressable>
      <Text style={[styles.value, grande && styles.valueG]} accessibilityLiveRegion="polite">
        {texto ?? h(minutos ?? 0)}
      </Text>
      <Pressable accessibilityRole="button" accessibilityLabel={labelMais} hitSlop={8} onPress={() => onChange(passo)} style={[styles.btn, grande && styles.btnG]}>
        <Text style={styles.sign}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  btn: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: colors.ink12, backgroundColor: colors.bgCard, alignItems: 'center', justifyContent: 'center' },
  sign: { fontFamily: fonts.inter600, fontSize: 18, color: colors.ink60, lineHeight: 20 },
  rowG: { justifyContent: 'space-between', alignSelf: 'stretch' },
  btnG: { width: 48, height: 48, borderRadius: 24 },
  valueG: { fontSize: 34, lineHeight: 40, flex: 1 },
  value: { fontFamily: fonts.nunito800, fontSize: 17, color: colors.greenInk, minWidth: 52, textAlign: 'center' },
});
