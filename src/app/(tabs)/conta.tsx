import { router } from 'expo-router';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { GhostButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { Row } from '@/components/Row';
import { Screen } from '@/components/Screen';
import { H1, H2, Muted } from '@/components/Text';
import { MOCK_BACKEND } from '@/lib/config';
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
      {MOCK_BACKEND && (
        <Card variant="sand" style={{ gap: 10 }}>
          <H2>{t('conta.teste')}</H2>
          <Muted>{t('conta.testeCorpo')}</Muted>
          <View style={{ gap: 8 }}>
            {filho && (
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
                resetar();
                router.replace('/boas-vindas');
              }}
            />
          </View>
        </Card>
      )}
    </Screen>
  );
}
