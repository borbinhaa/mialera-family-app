import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Bento } from '@/components/Bento';
import { CheckIcon } from '@/components/icons';
import { Screen } from '@/components/Screen';
import { H1 } from '@/components/Text';
import { useFilho } from '@/hooks/useFilho';
import { colors, fonts } from '@/theme/tokens';

const PASSO_MS = 600;
const TOTAL = 4;

/**
 * Transição curta entre os objetivos e a lista de apps: mostra o que o plano leva em
 * conta. O plano já está pronto (montado nos objetivos); com "reduzir movimento"
 * ligado, os itens aparecem de uma vez.
 */
export default function Montando() {
  const { t } = useTranslation();
  const filho = useFilho();
  const [feitos, setFeitos] = useState(0);

  const linhas = filho
    ? [
        t('onboarding.montando.l1', { faixa: t(`common.idadesLonga.${filho.faixa}`) }),
        t('onboarding.montando.l2'),
        t('onboarding.montando.l3'),
        t('onboarding.montando.l4'),
      ]
    : [];

  useEffect(() => {
    let vivo = true;
    const timers: ReturnType<typeof setTimeout>[] = [];
    void AccessibilityInfo.isReduceMotionEnabled().then((reduzir) => {
      if (!vivo) return;
      const passo = reduzir ? 0 : PASSO_MS;
      for (let i = 1; i <= TOTAL; i++) timers.push(setTimeout(() => setFeitos(i), passo * i));
      timers.push(setTimeout(() => router.replace('/apps'), passo * TOTAL + 700));
    });
    return () => {
      vivo = false;
      timers.forEach(clearTimeout);
    };
  }, []);

  if (!filho) return null;

  return (
    <Screen center>
      <Bento pose="happy" size={130} />
      <H1 style={styles.center} accessibilityLiveRegion="polite">
        {t('onboarding.montando.titulo', { nome: filho.nome })}
      </H1>
      <View style={styles.lista}>
        {linhas.map((l, i) => {
          const ok = feitos > i;
          return (
            <View key={l} style={[styles.item, !ok && styles.pendente]}>
              <View style={[styles.dot, ok && styles.dotOk]}>
                {ok ? <CheckIcon size={14} color={colors.bgCard} /> : <ActivityIndicator size="small" color={colors.green} />}
              </View>
              <Text style={styles.txt}>{l}</Text>
            </View>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center', marginTop: 8 },
  lista: { alignSelf: 'stretch', gap: 14, marginTop: 10, paddingHorizontal: 12 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  pendente: { opacity: 0.55 },
  dot: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  dotOk: { backgroundColor: colors.green },
  txt: { fontFamily: fonts.inter500, fontSize: 15, color: colors.ink, flex: 1 },
});
