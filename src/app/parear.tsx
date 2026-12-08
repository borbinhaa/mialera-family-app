import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { GhostButton, PrimaryButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { ObHeader } from '@/components/ObHeader';
import { Pill } from '@/components/Pill';
import { Screen } from '@/components/Screen';
import { H1, Muted } from '@/components/Text';
import { VALIDADE_CODIGO_MIN } from '@/lib/codigo';
import { useFilho } from '@/hooks/useFilho';
import { getFamilyService, getMockFamilyService } from '@/services/family';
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
  const mock = getMockFamilyService();
  const [falhou, setFalhou] = useState(false);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    if (!filhoId) return;
    // Com o servidor, só vale um convite feito para o filho que existe lá (não um do modo simulado).
    // Lido na hora, fora das dependências: criar o convite grava o serverId, e isso não deve gerar outro.
    const noServidor = !!useFamilyStore.getState().filhos.find((f) => f.id === filhoId)?.serverId;
    const valido = convite && convite.filhoId === filhoId && new Date(convite.expiraEm) > new Date() && (mock || noServidor);
    if (valido) return;
    let vivo = true;
    getFamilyService()
      .criarConvite(filhoId)
      .then((c) => vivo && setConvite(c))
      .catch(() => vivo && setFalhou(true));
    return () => {
      vivo = false;
    };
  }, [filhoId, mock, convite, setConvite, tentativa]);

  useEffect(() => {
    if (!convite || !filhoId) return;
    return getFamilyService().aoParear(convite, (quando) => {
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
        {falhou ? (
          <View style={styles.falha}>
            <Muted style={styles.centro}>{t('onboarding.parear.falhou')}</Muted>
            <PrimaryButton
              small
              testID="parear-tentar"
              label={t('onboarding.parear.tentar')}
              onPress={() => {
                setFalhou(false);
                setTentativa((n) => n + 1);
              }}
            />
          </View>
        ) : convite ? (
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
      {mock && convite && (
        <GhostButton outlined testID="parear-simular" label={t('onboarding.parear.simular')} onPress={() => mock.simularPareamento(convite.codigo)} />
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
  falha: { alignItems: 'center', gap: 10, alignSelf: 'stretch' },
  centro: { textAlign: 'center' },
  code: { flexDirection: 'row', gap: 7 },
  box: { width: 40, height: 50, borderRadius: 12, borderWidth: 1, borderColor: colors.ink12, backgroundColor: colors.bgApp, alignItems: 'center', justifyContent: 'center' },
  boxTxt: { fontFamily: fonts.nunito800, fontSize: 22, color: colors.ink },
  aviso: { borderRadius: 14, borderWidth: 1, borderColor: colors.sandBorder, backgroundColor: colors.sandBg, padding: 12 },
});
