import { router } from 'expo-router';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { PrimaryButton } from '@/components/Buttons';
import { ObHeader } from '@/components/ObHeader';
import { Screen } from '@/components/Screen';
import { SelectCard } from '@/components/SelectCard';
import { H1, Muted } from '@/components/Text';
import type { Foco } from '@/lib/types';
import { useFamilyStore } from '@/store/useFamilyStore';

const FOCOS: Foco[] = ['videosJogos', 'dormir', 'brigas', 'escola'];

export default function FocoScreen() {
  const { t } = useTranslation();
  const { foco, nome } = useFamilyStore((s) => s.rascunho);
  const setRascunho = useFamilyStore((s) => s.setRascunho);
  const montarPlano = useFamilyStore((s) => s.montarPlano);

  const seguir = () => {
    montarPlano();
    router.push('/combinados');
  };

  return (
    <Screen bg="flat" header={<ObHeader progress={0.4} />} footer={<PrimaryButton testID="ob-foco-continuar" label={t('common.continuar')} onPress={seguir} />}>
      <H1>{t('onboarding.foco.titulo')}</H1>
      <Muted>{t('onboarding.foco.corpo', { nome })}</Muted>
      <View style={{ gap: 10 }}>
        {FOCOS.map((f) => (
          <SelectCard key={f} testID={`ob-foco-${f}`} label={t(`focos.${f}`)} selected={foco === f} onPress={() => setRascunho({ foco: f })} />
        ))}
      </View>
    </Screen>
  );
}
