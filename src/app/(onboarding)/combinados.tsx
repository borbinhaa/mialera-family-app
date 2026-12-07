import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Avatar } from '@/components/Avatar';
import { PrimaryButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { ObHeader } from '@/components/ObHeader';
import { Row } from '@/components/Row';
import { Screen } from '@/components/Screen';
import { Stepper } from '@/components/Stepper';
import { H2, Label, Muted } from '@/components/Text';
import { Toggle } from '@/components/Toggle';
import { ajustarMinutos, rotuloCombinado, valorCombinado } from '@/features/combinados';
import { useFilho } from '@/hooks/useFilho';
import { useFamilyStore } from '@/store/useFamilyStore';
import { colors } from '@/theme/tokens';

export default function Combinados() {
  const { t } = useTranslation();
  const filho = useFilho();
  const atualizar = useFamilyStore((s) => s.atualizarCombinado);
  const setPode = useFamilyStore((s) => s.setPodePedirTempo);
  if (!filho) return null;
  const [principal, ...resto] = filho.combinados;

  return (
    <Screen bg="flat" header={<ObHeader progress={0.55} />} footer={<PrimaryButton testID="ob-combinados-continuar" label={t('onboarding.combinados.cta')} onPress={() => router.push('/seu-painel')} />}>
      <View style={styles.head}>
        <Avatar nome={filho.nome} />
        <View>
          <H2>{t('onboarding.combinados.titulo', { nome: filho.nome })}</H2>
          <Muted>{t('onboarding.combinados.sugestao', { faixa: t(`common.idadesLonga.${filho.faixa}`) })}</Muted>
        </View>
      </View>
      <Card variant="soft" style={{ gap: 8 }}>
        <Label style={{ color: colors.greenInk }}>{t('onboarding.combinados.primeiro')}</Label>
        <View style={styles.between}>
          <H2 style={{ color: colors.greenInk }}>{rotuloCombinado(principal, t)}</H2>
          {principal.minutos != null ? (
            <Stepper
              minutos={principal.minutos}
              labelMenos="−15 min"
              labelMais="+15 min"
              onChange={(d) => atualizar(filho.id, principal.id, { minutos: ajustarMinutos(principal.minutos!, d) })}
            />
          ) : (
            <H2 style={{ color: colors.greenInk }}>{valorCombinado(principal, t)}</H2>
          )}
        </View>
        {principal.pausa && <Muted style={{ color: colors.greenInk }}>{t('combinados.comPausa')}</Muted>}
      </Card>
      <Card style={styles.list}>
        {resto.map((c, i) => (
          <Row
            key={c.id}
            first={i === 0}
            label={`${rotuloCombinado(c, t)} · ${valorCombinado(c, t)}`}
            right={<Toggle label={rotuloCombinado(c, t)} value={c.ligado} onChange={(v) => atualizar(filho.id, c.id, { ligado: v })} />}
          />
        ))}
        <Row label={t('combinados.podePedir')} right={<Toggle label={t('combinados.podePedir')} value={filho.podePedirTempo} onChange={(v) => setPode(filho.id, v)} />} />
      </Card>
      <Muted>{t('onboarding.combinados.nota')}</Muted>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  list: { paddingVertical: 4 },
});
