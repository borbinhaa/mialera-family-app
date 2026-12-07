import { router } from 'expo-router';
import { StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { PrimaryButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { ObHeader } from '@/components/ObHeader';
import { Screen } from '@/components/Screen';
import { Stepper } from '@/components/Stepper';
import { H1, Label, Muted } from '@/components/Text';
import { ajustarUso, USO_PASSO } from '@/lib/projecao';
import { useFamilyStore } from '@/store/useFamilyStore';

/** Palpite do responsável. É o número que alimenta a projeção até os 18. */
export default function Uso() {
  const { t } = useTranslation();
  const { nome, usoMin } = useFamilyStore((s) => s.rascunho);
  const setRascunho = useFamilyStore((s) => s.setRascunho);

  return (
    <Screen
      bg="flat"
      header={<ObHeader progress={0.2} />}
      footer={<PrimaryButton testID="ob-uso-continuar" label={t('onboarding.uso.cta')} onPress={() => router.push('/projecao')} />}>
      <H1>{t('onboarding.uso.titulo', { nome: nome.trim() })}</H1>
      <Muted>{t('onboarding.uso.corpo')}</Muted>
      <Card style={styles.card}>
        <Label>{t('onboarding.uso.rotulo')}</Label>
        <Stepper
          grande
          passo={USO_PASSO}
          minutos={usoMin}
          onChange={(d) => setRascunho({ usoMin: ajustarUso(usoMin, d) })}
          labelMenos={t('onboarding.uso.menos')}
          labelMais={t('onboarding.uso.mais')}
        />
      </Card>
      <Muted style={styles.nota}>{t('onboarding.uso.nota')}</Muted>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: 10, paddingVertical: 16 },
  nota: { fontSize: 13 },
});
