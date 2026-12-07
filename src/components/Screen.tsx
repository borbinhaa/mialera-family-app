import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme/tokens';

type Props = {
  children: ReactNode;
  /** Rodapé fixo (botão principal), fora da rolagem. */
  footer?: ReactNode;
  /** Cabeçalho fixo (ObHeader), fora da rolagem. */
  header?: ReactNode;
  /** `gradient` é o fundo da Home do Mialera; `flat` o das telas de formulário. */
  bg?: 'gradient' | 'flat';
  center?: boolean;
  edges?: ('top' | 'bottom')[];
};

export function Screen({ children, footer, header, bg = 'gradient', center, edges = ['top', 'bottom'] }: Props) {
  return (
    <View style={styles.root}>
      {bg === 'gradient' && (
        <LinearGradient colors={[colors.gradientTop, colors.bgApp]} locations={[0, 0.42]} style={StyleSheet.absoluteFill} />
      )}
      <SafeAreaView style={styles.safe} edges={edges}>
        {header}
        <ScrollView
          contentContainerStyle={[styles.body, center && styles.center]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
        {footer && <View style={styles.footer}>{footer}</View>}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgApp },
  safe: { flex: 1 },
  body: { paddingHorizontal: spacing.screenWide, paddingTop: spacing.xs, paddingBottom: spacing.xl, gap: spacing.md },
  center: { flexGrow: 1, justifyContent: 'center', alignItems: 'center' },
  footer: { paddingHorizontal: spacing.screenWide, paddingBottom: spacing.md, paddingTop: spacing.xs, gap: spacing.xxs },
});
