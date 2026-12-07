import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { PrimaryButton } from '@/components/Buttons';
import { ObHeader } from '@/components/ObHeader';
import { Screen } from '@/components/Screen';
import { H1, Muted } from '@/components/Text';
import { ListaGrupos } from '@/features/ListaGrupos';
import { useFilho } from '@/hooks/useFilho';
import { analytics } from '@/services/analytics';
import { useFamilyStore } from '@/store/useFamilyStore';

/**
 * A lista do que vai ser bloqueado, já pronta pela idade e pelos objetivos: o
 * pai só confere e ajusta. Os apps são exemplos de cada grupo; a escolha exata
 * acontece no celular do filho, e a tela diz isso sempre.
 */
export default function Apps() {
  const { t } = useTranslation();
  const filho = useFilho();
  const atualizarGrupo = useFamilyStore((s) => s.atualizarGrupo);
  if (!filho) return null;
  const dormir = filho.combinados.find((c) => c.id === 'dormir' && c.ligado);

  return (
    <Screen
      bg="flat"
      header={<ObHeader progress={0.5} />}
      footer={<PrimaryButton testID="ob-apps-continuar" label={t('onboarding.apps.cta')} onPress={() => router.push('/combinados')} />}>
      <H1>{t('onboarding.apps.titulo', { nome: filho.nome })}</H1>
      <Muted>{`${t('onboarding.apps.corpo')} ${t('onboarding.apps.toque')}`}</Muted>
      <ListaGrupos
        grupos={filho.grupos}
        idade={filho.idade}
        dormirAs={dormir?.inicio}
        onChange={(g, patch) => {
          atualizarGrupo(filho.id, g, patch);
          if (patch.estado) analytics.track('onboarding_grupos_alterados', { grupo: g, estado: patch.estado });
        }}
      />
      <Muted style={{ fontSize: 12.5 }}>{t('onboarding.apps.nota', { nome: filho.nome })}</Muted>
    </Screen>
  );
}
