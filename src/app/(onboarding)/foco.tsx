import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { PrimaryButton } from '@/components/Buttons';
import { CheckIcon } from '@/components/icons';
import { ObHeader } from '@/components/ObHeader';
import { Screen } from '@/components/Screen';
import { H1, Muted } from '@/components/Text';
import type { Foco } from '@/lib/types';
import { analytics } from '@/services/analytics';
import { useFamilyStore } from '@/store/useFamilyStore';
import { colors, fonts, radius } from '@/theme/tokens';

const OBJETIVOS: { id: Foco; emoji: string }[] = [
  { id: 'tempo', emoji: '📱' },
  { id: 'escola', emoji: '📚' },
  { id: 'dormir', emoji: '😴' },
  { id: 'brigas', emoji: '😤' },
  { id: 'jogos', emoji: '🎮' },
  { id: 'videosRedes', emoji: '🎬' },
  { id: 'familia', emoji: '👨‍👩‍👧' },
];

/**
 * Objetivos em grade com emoji, escolha múltipla. Cada objetivo liga um
 * combinado ou um grupo de apps; a ordem dos toques ordena o plano.
 */
export default function FocoScreen() {
  const { t } = useTranslation();
  const { focos, nome } = useFamilyStore((s) => s.rascunho);
  const alternar = useFamilyStore((s) => s.alternarFoco);
  const montarPlano = useFamilyStore((s) => s.montarPlano);
  const vazio = focos.length === 0;

  const seguir = () => {
    // Só os ids dos objetivos: nada do filho vai no evento.
    analytics.track('onboarding_objetivos', { objetivos: focos, total: focos.length });
    montarPlano();
    router.push('/montando');
  };

  return (
    <Screen
      bg="flat"
      header={<ObHeader progress={0.42} />}
      footer={<PrimaryButton testID="ob-foco-continuar" disabled={vazio} label={vazio ? t('onboarding.foco.minimo') : t('common.continuar')} onPress={seguir} />}>
      <H1>{t('onboarding.foco.titulo', { nome: nome.trim() })}</H1>
      <Muted>{t('onboarding.foco.corpo')}</Muted>
      <View style={styles.grid}>
        {OBJETIVOS.map(({ id, emoji }) => {
          const on = focos.includes(id);
          return (
            <Pressable
              key={id}
              testID={`ob-foco-${id}`}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              accessibilityLabel={t(`focos.${id}`)}
              onPress={() => alternar(id)}
              style={({ pressed }) => [styles.tile, on && styles.tileOn, pressed && styles.pressed]}>
              <View style={[styles.check, on && styles.checkOn]}>{on && <CheckIcon size={12} color={colors.bgCard} />}</View>
              <View style={[styles.bubble, on && styles.bubbleOn]}>
                <Text style={styles.emoji}>{emoji}</Text>
              </View>
              <Text style={[styles.label, on && styles.labelOn]}>{t(`focos.${id}`)}</Text>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  tile: {
    width: '48.3%',
    minHeight: 138,
    borderRadius: radius.cardInner,
    borderWidth: 1.5,
    borderColor: colors.ink12,
    backgroundColor: colors.bgCard,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    paddingVertical: 14,
    gap: 10,
  },
  tileOn: { borderColor: colors.green, backgroundColor: colors.greenSoft },
  pressed: { opacity: 0.85 },
  check: { position: 'absolute', top: 10, left: 10, width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: colors.ink14, alignItems: 'center', justifyContent: 'center' },
  checkOn: { backgroundColor: colors.green, borderColor: colors.green },
  bubble: { width: 58, height: 58, borderRadius: 29, backgroundColor: colors.bgApp, alignItems: 'center', justifyContent: 'center' },
  bubbleOn: { backgroundColor: colors.bgCard },
  emoji: { fontSize: 30 },
  label: { fontFamily: fonts.inter600, fontSize: 14, lineHeight: 18, color: colors.ink, textAlign: 'center' },
  labelOn: { color: colors.greenInk },
});
