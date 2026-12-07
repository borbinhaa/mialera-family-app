import { StyleSheet, Text, type TextProps } from 'react-native';

import { colors, fonts, type as typo } from '@/theme/tokens';

/** Atalhos para os estilos de texto do Mialera, um pouco maiores no celular. */
export function H1({ style, ...p }: TextProps) {
  return <Text accessibilityRole="header" style={[typo.h1, style]} {...p} />;
}
export function H2({ style, ...p }: TextProps) {
  return <Text style={[typo.h2, style]} {...p} />;
}
export function Label({ style, ...p }: TextProps) {
  return <Text style={[typo.lb, styles.lb, style]} {...p} />;
}
export function Muted({ style, ...p }: TextProps) {
  return <Text style={[typo.mut, styles.mut, style]} {...p} />;
}
export function Body({ style, ...p }: TextProps) {
  return <Text style={[typo.body, styles.body, style]} {...p} />;
}

const styles = StyleSheet.create({
  lb: { fontSize: 11 },
  mut: { fontSize: 14, lineHeight: 20 },
  body: { fontSize: 14, lineHeight: 20, fontFamily: fonts.inter500, color: colors.ink },
});
