import { router } from 'expo-router';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { GhostButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { Row } from '@/components/Row';
import { Screen } from '@/components/Screen';
import { H1, H2, Muted } from '@/components/Text';
import { MOCK_BACKEND } from '@/lib/config';
import { apagarFilhosRemotos } from '@/services/sync';
import { useFamilyStore } from '@/store/useFamilyStore';

export default function Conta() {
  const { t } = useTranslation();
  const assinante = useFamilyStore((s) => s.assinante);
  const plano = useFamilyStore((s) => s.planoEscolhido);
  const conta = useFamilyStore((s) => s.conta);
  const filho = useFamilyStore((s) => s.filhos[0]);
  const adicionarPedido = useFamilyStore((s) => s.adicionarPedido);
  const resetar = useFamilyStore((s) => s.resetar);

  return (
    <Screen edges={['top']}>
      <H1>{t('conta.titulo')}</H1>
      <Card style={{ paddingVertical: 4 }}>
        <Row first label={t('conta.plano')} value={assinante ? t(plano === 'anual' ? 'conta.familia' : 'conta.familiaMensal') : t('conta.semPlano')} />
        <Row label={t('conta.contaLb')} value={conta ? t(`conta.provedor.${conta.provedor}`) : t('conta.semConta')} />
      </Card>
      {(MOCK_BACKEND || __DEV__) && (
        <Card variant="sand" style={{ gap: 10 }}>
          <H2>{t('conta.teste')}</H2>
          <Muted>{t(MOCK_BACKEND ? 'conta.testeCorpo' : 'conta.testeCorpoApi')}</Muted>
          <View style={{ gap: 8 }}>
            {MOCK_BACKEND && filho && (
              <GhostButton
                outlined
                testID="teste-pedido"
                label={t('conta.simPedido')}
                onPress={() => adicionarPedido({ filhoId: filho.id, minutos: 15, app: 'YouTube', motivo: 'Terminar o vídeo da lição' })}
              />
            )}
            <GhostButton
              outlined
              testID="teste-resetar"
              label={t('conta.resetar')}
              onPress={() => {
                // Com o backend real, apaga os filhos lá também: o celular de cada um sai da família.
                void apagarFilhosRemotos().then(() => {
                  resetar();
                  router.replace('/boas-vindas');
                });
              }}
            />
          </View>
        </Card>
      )}
    </Screen>
  );
}
