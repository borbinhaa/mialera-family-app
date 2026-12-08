import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Card } from '@/components/Card';
import { Pill } from '@/components/Pill';
import { Row } from '@/components/Row';
import { Screen } from '@/components/Screen';
import { H1, Label, Muted } from '@/components/Text';
import { PedidoCard } from '@/features/PedidoCard';
import { h } from '@/lib/format';
import { responderPedido as responder } from '@/services/sync';
import { useFamilyStore } from '@/store/useFamilyStore';

export default function Pedidos() {
  const { t } = useTranslation();
  const pedidos = useFamilyStore((s) => s.pedidos);
  const filhos = useFamilyStore((s) => s.filhos);
  const nomeDe = (id: string) => filhos.find((f) => f.id === id)?.nome ?? '';
  const abertos = pedidos.filter((p) => p.status === 'aberto');
  const respondidos = pedidos.filter((p) => p.status !== 'aberto');

  return (
    <Screen edges={['top']}>
      <H1>{t('pedidos.titulo')}</H1>
      <Muted>{t('pedidos.corpo')}</Muted>
      {pedidos.length === 0 && (
        <Card>
          <Muted>{filhos[0] ? t('pedidos.vazio', { nome: filhos[0].nome }) : t('pedidos.vazioSemNome')}</Muted>
        </Card>
      )}
      {abertos.map((p) => (
        <PedidoCard
          key={p.id}
          nome={nomeDe(p.filhoId)}
          minutos={p.minutos}
          app={p.app}
          motivo={p.motivo}
          onDar={() => void responder(p.id, 'dado')}
          onNegar={() => void responder(p.id, 'negado')}
        />
      ))}
      {respondidos.length > 0 && (
        <View style={styles.section}>
          <Label>{t('pedidos.maisCedo')}</Label>
          <Card style={styles.list}>
            {respondidos.map((p, i) => (
              <Row
                key={p.id}
                first={i === 0}
                label={[`${nomeDe(p.filhoId)} · +${h(p.minutos)}`, p.app].filter(Boolean).join(' ')}
                right={<Pill tone={p.status === 'dado' ? 'green' : 'sand'} label={t(p.status === 'dado' ? 'pedidos.dado' : 'pedidos.negado')} />}
              />
            ))}
          </Card>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8 },
  list: { paddingVertical: 4 },
});
