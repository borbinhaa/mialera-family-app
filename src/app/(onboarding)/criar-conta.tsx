import { router } from 'expo-router';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { GhostButton, PrimaryButton } from '@/components/Buttons';
import { Pill } from '@/components/Pill';
import { Screen } from '@/components/Screen';
import { H1, Muted } from '@/components/Text';
import { PET_NAME } from '@/lib/constants';
import { useFilho } from '@/hooks/useFilho';
import { useFamilyStore } from '@/store/useFamilyStore';

/**
 * Conta logo depois de pagar, confirmando a escolha (viés de apoio à escolha).
 * Os botões ainda são simulados: o login real reaproveita o do mialera-app
 * (Supabase com Apple e Google) quando a API da família existir.
 */
export default function CriarConta() {
  const { t } = useTranslation();
  const filho = useFilho();
  const assinante = useFamilyStore((s) => s.assinante);
  const entrar = useFamilyStore((s) => s.entrar);
  const nome = filho?.nome ?? '';

  const seguir = (p: 'apple' | 'google' | 'email') => {
    entrar(p);
    router.replace(assinante && filho ? '/passos' : '/boas-vindas');
  };

  return (
    <Screen bg="flat">
      <View style={{ height: 24 }} />
      {assinante && filho && <Pill label={`✓ ${t('onboarding.conta.ativo', { nome })}`} />}
      <H1>{assinante && filho ? t('onboarding.conta.titulo', { nome, petName: PET_NAME }) : t('onboarding.boasVindas.jaTenho')}</H1>
      <Muted>{t('onboarding.conta.corpo')}</Muted>
      <View style={{ gap: 10, marginTop: 8 }}>
        <PrimaryButton testID="conta-apple" tone="black" label={t('onboarding.conta.apple')} onPress={() => seguir('apple')} />
        <GhostButton outlined tone="ink" label={t('onboarding.conta.google')} onPress={() => seguir('google')} />
        <GhostButton outlined tone="ink" label={t('onboarding.conta.email')} onPress={() => seguir('email')} />
      </View>
    </Screen>
  );
}
