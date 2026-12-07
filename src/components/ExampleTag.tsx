import { StyleSheet, Text } from 'react-native';
import { useTranslation } from 'react-i18next';

import { colors, fonts } from '@/theme/tokens';

/** Marca dado de exemplo: nada inventado passa por dado real. */
export function ExampleTag() {
  const { t } = useTranslation();
  return <Text style={styles.tag}>{t('common.exemplo').toUpperCase()}</Text>;
}

const styles = StyleSheet.create({
  tag: { fontFamily: fonts.inter600, fontSize: 9.5, letterSpacing: 0.6, color: colors.tealInk, backgroundColor: colors.tealSoft, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 6, overflow: 'hidden' },
});
