import { router } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { GhostButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { ObHeader } from '@/components/ObHeader';
import { Pill } from '@/components/Pill';
import { Screen } from '@/components/Screen';
import { H1, Muted } from '@/components/Text';
import { VALIDADE_CODIGO_MIN } from '@/lib/codigo';
import { MOCK_BACKEND } from '@/lib/config';
import { useFilho } from '@/hooks/useFilho';
import { getFamilyService } from '@/services/family';
import { useFamilyStore } from '@/store/useFamilyStore';
import { colors, fonts } from '@/theme/tokens';

/** Pareamento por código. Reaproveita o convite válido em vez de gerar outro a cada visita. */
export default function Parear() {
  const { t } = useTranslation();
  const filho = useFilho();
  const convite = useFamilyStore((s) => s.convite);
  const setConvite = useFamilyStore((s) => s.setConvite);
  const marcarPareado = useFamilyStore((s) => s.marcarPareado);
  const filhoId = filho?.id;

  useEffect(() => {
    if (!filhoId) return;
    const valido = convite && convite.filhoId === filhoId && new Date(convite.expiraEm) > new Date();
    if (!valido) void getFamilyService().criarConvite(filhoId).then(setConvite);
  }, [filhoId, convite, setConvite]);

  useEffect(() => {
    if (!convite || !filhoId) return;
    return getFamilyService().aoParear(convite.codigo, (quando) => {
      marcarPareado(filhoId, quando);
      router.replace('/entrou');
    });
  }, [convite, filhoId, marcarPareado]);

  if (!filho) return null;
  const nome = filho.nome;

  return (
    <Screen bg="flat" header={<ObHeader progress={0.9} />}>
      <H1>{t('onboarding.parear.titulo', { nome })}</H1>
      <Card style={{ gap: 12 }}>
        {(['p1', 'p2', 'p3'] as const).map((k, i) => (
          <View key={k} style={styles.step}>
            <View style={styles.num}>
              <Text style={styles.numTxt}>{i + 1}</Text>
            </View>
            <Text style={styles.stepTxt}>{t(`onboarding.parear.${k}`)}</Text>
          </View>
        ))}
      </Card>
      <Card style={styles.codeCard}>
        {convite ? (
          <View style={styles.code} accessible accessibilityLabel={convite.codigo.split('').join(' ')} testID="parear-codigo">
            {convite.codigo.split('').map((c, i) => (
              <View key={i} style={styles.box}>
                <Text style={styles.boxTxt}>{c}</Text>
              </View>
            ))}
          </View>
        ) : (
          <ActivityIndicator color={colors.green} />
        )}
        <Muted style={{ fontSize: 12.5 }}>{t('onboarding.parear.validade', { min: VALIDADE_CODIGO_MIN })}</Muted>
      </Card>
      <View style={{ alignItems: 'center' }}>
        <Pill tone="teal" label={t('onboarding.parear.esperando', { nome })} />
      </View>
      {filho.plataforma === 'ios' && (
        <View style={styles.aviso}>
          <Muted style={{ fontSize: 13 }}>{t('onboarding.parear.avisoIos', { nome })}</Muted>
        </View>
      )}
      {MOCK_BACKEND && convite && (
        <GhostButton outlined testID="parear-simular" label={t('onboarding.parear.simular')} onPress={() => getFamilyService().simularPareamento(convite.codigo)} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  step: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  num: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.greenSoft, alignItems: 'center', justifyContent: 'center' },
  numTxt: { fontFamily: fonts.inter700, fontSize: 12, color: colors.greenInk },
  stepTxt: { flex: 1, fontFamily: fonts.inter500, fontSize: 14, color: colors.ink },
  codeCard: { alignItems: 'center', gap: 10 },
  code: { flexDirection: 'row', gap: 7 },
  box: { width: 40, height: 50, borderRadius: 12, borderWidth: 1, borderColor: colors.ink12, backgroundColor: colors.bgApp, alignItems: 'center', justifyContent: 'center' },
  boxTxt: { fontFamily: fonts.nunito800, fontSize: 22, color: colors.ink },
  aviso: { borderRadius: 14, borderWidth: 1, borderColor: colors.sandBorder, backgroundColor: colors.sandBg, padding: 12 },
});
