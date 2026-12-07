import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { colors, spacing } from '@/theme/tokens';
import { ProgressBar } from './ProgressBar';

/** Cabeçalho do onboarding: voltar e barra de progresso (que nunca começa em zero). */
export function ObHeader({ progress, back = true }: { progress: number; back?: boolean }) {
  const { t } = useTranslation();
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('common.voltar')}
        hitSlop={12}
        disabled={!back}
        onPress={() => router.back()}
        style={[styles.back, !back && { opacity: 0 }]}>
        <Text style={styles.chev}>‹</Text>
      </Pressable>
      <View style={{ flex: 1 }}>
        <ProgressBar value={progress} height={5} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.screen, paddingVertical: spacing.xs },
  back: { width: 28, height: 32, justifyContent: 'center' },
  chev: { fontSize: 28, lineHeight: 30, color: colors.ink60 },
});
