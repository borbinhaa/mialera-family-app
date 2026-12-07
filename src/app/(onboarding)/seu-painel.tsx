import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Bento } from '@/components/Bento';
import { PrimaryButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { ExampleTag } from '@/components/ExampleTag';
import { MiniBars } from '@/components/MiniBars';
import { ObHeader } from '@/components/ObHeader';
import { Screen } from '@/components/Screen';
import { H1, Label, Muted } from '@/components/Text';
import { FilhoCard } from '@/features/FilhoCard';
import { PedidoCard } from '@/features/PedidoCard';
import { useFilho } from '@/hooks/useFilho';

/** Semana de exemplo, marcada como tal: mostra o destino antes da partida. */
const SEMANA_EXEMPLO = [0.7, 0.55, 0.9, 0.6, 0.45, 0.8, 0.35];

export default function SeuPainel() {
  const { t } = useTranslation();
  const filho = useFilho();
  if (!filho) return null;
  return (
    <Screen header={<ObHeader progress={0.65} />} footer={<PrimaryButton testID="ob-painel-continuar" label={t('onboarding.painel.cta', { nome: filho.nome })} onPress={() => router.push('/previa')} />}>
      <View style={styles.between}>
        <View style={{ flex: 1 }}>
          <H1>{t('onboarding.painel.titulo')}</H1>
          <Muted>{t('onboarding.painel.corpo', { nome: filho.nome })}</Muted>
        </View>
        <Bento pose="front" size={56} />
      </View>
      <FilhoCard filho={filho} />
      <PedidoCard exemplo nome={filho.nome} minutos={15} app="YouTube" />
      <Card style={{ gap: 10 }}>
        <View style={styles.between}>
          <Label>{t('tabs.semana')}</Label>
          <ExampleTag />
        </View>
        <MiniBars valores={SEMANA_EXEMPLO} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
});
