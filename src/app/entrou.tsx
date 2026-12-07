import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Avatar } from '@/components/Avatar';
import { Bento } from '@/components/Bento';
import { PrimaryButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { Pill } from '@/components/Pill';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { H1, H2, Muted } from '@/components/Text';
import { regrasAtivas } from '@/lib/plano';
import { useFilho } from '@/hooks/useFilho';
import { useFamilyStore } from '@/store/useFamilyStore';

/** O pico do onboarding (regra do pico e fim): comemora, não só confirma. */
export default function Entrou() {
  const { t } = useTranslation();
  const filho = useFilho();
  const concluir = useFamilyStore((s) => s.concluirOnboarding);
  const limpar = useFamilyStore((s) => s.limparRecemPareado);
  if (!filho) return null;
  const hora = filho.pareadoEm ? new Date(filho.pareadoEm).toTimeString().slice(0, 5) : '';

  const seguir = () => {
    concluir();
    limpar();
    router.replace('/(tabs)');
  };

  return (
    <Screen center footer={<PrimaryButton testID="entrou-painel" label={t('onboarding.entrou.cta')} onPress={seguir} />}>
      <Bento pose="happy" size={150} />
      <H1 style={styles.center}>{t('onboarding.entrou.titulo', { nome: filho.nome })}</H1>
      <Muted style={styles.center}>{t('onboarding.entrou.corpo', { count: regrasAtivas(filho.combinados, filho.grupos) })}</Muted>
      <Card style={styles.card}>
        <View style={styles.between}>
          <View style={styles.row}>
            <Avatar nome={filho.nome} size={34} />
            <H2>{filho.nome}</H2>
          </View>
          <Pill label={t('painel.noCombinado')} />
        </View>
        <ProgressBar value={0} />
        <Muted style={{ fontSize: 12.5 }}>{t('onboarding.entrou.ligado', { hora })}</Muted>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  card: { alignSelf: 'stretch', gap: 10, marginTop: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
