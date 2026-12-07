import { router } from 'expo-router';
import { StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Bento } from '@/components/Bento';
import { GhostButton, PrimaryButton } from '@/components/Buttons';
import { H1, Muted } from '@/components/Text';
import { Screen } from '@/components/Screen';
import { PET_NAME } from '@/lib/constants';

export default function BoasVindas() {
  const { t } = useTranslation();
  return (
    <Screen
      center
      footer={
        <>
          <PrimaryButton testID="ob-comecar" label={t('onboarding.boasVindas.cta')} onPress={() => router.push('/quem')} />
          <GhostButton label={t('onboarding.boasVindas.jaTenho')} onPress={() => router.push('/criar-conta')} />
        </>
      }>
      <Bento pose="wave" size={150} />
      <H1 style={styles.title}>{t('onboarding.boasVindas.titulo')}</H1>
      <Muted style={styles.center}>{t('onboarding.boasVindas.corpo', { petName: PET_NAME })}</Muted>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { textAlign: 'center', marginTop: 8 },
  center: { textAlign: 'center' },
});
