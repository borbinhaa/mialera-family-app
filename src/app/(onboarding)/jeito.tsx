import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Bento } from '@/components/Bento';
import { PrimaryButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { ChatIcon, ClockIcon, LockIcon } from '@/components/icons';
import { ObHeader } from '@/components/ObHeader';
import { Screen } from '@/components/Screen';
import { H1, Muted } from '@/components/Text';
import { PET_NAME } from '@/lib/constants';
import { useFamilyStore } from '@/store/useFamilyStore';
import { colors, fonts } from '@/theme/tokens';

/** Responde a objeção de espionagem antes de o pai montar as regras. */
export default function Jeito() {
  const { t } = useTranslation();
  const nome = useFamilyStore((s) => s.rascunho.nome.trim());
  const itens: { icon: ReactNode; titulo: string; corpo: string }[] = [
    { icon: <ClockIcon color={colors.greenInk} />, titulo: t('onboarding.jeito.i1t'), corpo: t('onboarding.jeito.i1c') },
    { icon: <LockIcon size={20} color={colors.greenInk} />, titulo: t('onboarding.jeito.i2t'), corpo: t('onboarding.jeito.i2c') },
    { icon: <ChatIcon size={20} color={colors.greenInk} />, titulo: t('onboarding.jeito.i3t'), corpo: t('onboarding.jeito.i3c') },
  ];

  return (
    <Screen
      header={<ObHeader progress={0.35} />}
      footer={<PrimaryButton testID="ob-jeito-continuar" label={t('common.continuar')} onPress={() => router.push('/foco')} />}>
      <View style={styles.hero}>
        <Bento pose="cozy" size={120} />
      </View>
      <H1 style={styles.center}>{t('onboarding.jeito.titulo')}</H1>
      <Muted style={styles.center}>{t('onboarding.jeito.corpo', { petName: PET_NAME, nome })}</Muted>
      <Card style={styles.card}>
        {itens.map((i, n) => (
          <View key={i.titulo} style={[styles.item, n > 0 && styles.border]}>
            <View style={styles.icon}>{i.icon}</View>
            <View style={styles.texts}>
              <Text style={styles.titulo}>{i.titulo}</Text>
              <Muted style={styles.corpo}>{i.corpo}</Muted>
            </View>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center' },
  center: { textAlign: 'center' },
  card: { paddingVertical: 6 },
  item: { flexDirection: 'row', gap: 12, paddingVertical: 12, alignItems: 'flex-start' },
  border: { borderTopWidth: 1, borderTopColor: colors.ink08 },
  icon: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.greenSoft, alignItems: 'center', justifyContent: 'center' },
  texts: { flex: 1, gap: 2 },
  titulo: { fontFamily: fonts.nunito700, fontSize: 15, color: colors.ink },
  corpo: { fontSize: 13, lineHeight: 18 },
});
