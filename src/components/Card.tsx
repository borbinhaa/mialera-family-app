import { StyleSheet, View, type ViewProps } from 'react-native';

import { cardShadow, colors, radius, spacing } from '@/theme/tokens';

type Props = ViewProps & { variant?: 'default' | 'soft' | 'sand' | 'dark' };

/** O cartão do Mialera (mesmas variantes do `Card` do app). */
export function Card({ variant = 'default', style, ...rest }: Props) {
  return <View style={[styles.base, styles[variant], style]} {...rest} />;
}

const styles = StyleSheet.create({
  base: { borderRadius: radius.card, padding: spacing.xl },
  default: { backgroundColor: colors.bgCard, borderWidth: 1, borderColor: colors.ink08, ...cardShadow },
  soft: { backgroundColor: colors.greenSoft, borderWidth: 1, borderColor: colors.greenBorder },
  sand: { backgroundColor: colors.sandBg, borderWidth: 1, borderColor: colors.sandBorder },
  dark: { backgroundColor: colors.darkSession },
});
