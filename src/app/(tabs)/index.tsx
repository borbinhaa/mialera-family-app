import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Bento } from '@/components/Bento';
import { Card } from '@/components/Card';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { H1, Label, Muted } from '@/components/Text';
import { FilhoCard } from '@/features/FilhoCard';
import { PedidoCard } from '@/features/PedidoCard';
import { progresso } from '@/lib/passos';
import { responderPedido as responder } from '@/services/sync';
import { useFamilyStore } from '@/store/useFamilyStore';
import { colors } from '@/theme/tokens';

export default function Painel() {
  const { t } = useTranslation();
  const filhos = useFamilyStore((s) => s.filhos);
  const pedidos = useFamilyStore((s) => s.pedidos);
  const assinante = useFamilyStore((s) => s.assinante);
  const avisos = useFamilyStore((s) => s.avisos);
  const aberto = pedidos.find((p) => p.status === 'aberto');
  const filhoDoPedido = aberto && filhos.find((f) => f.id === aberto.filhoId);
  const p = progresso({ assinante, pareado: !!filhos[0]?.pareadoEm, avisos });

  return (
    <Screen edges={['top']}>
      <View style={styles.between}>
        <View>
          <H1>{t('painel.saudacao')}</H1>
          <Muted>{t('painel.hoje')}</Muted>
        </View>
        <Bento pose="front" size={52} />
      </View>
      {filhos.map((f) => (
        <Pressable key={f.id} accessibilityRole="button" onPress={() => router.push(`/filhos/${f.id}`)}>
          <FilhoCard filho={f} onLigar={() => router.push('/parear')} />
        </Pressable>
      ))}
      {aberto && filhoDoPedido && (
        <PedidoCard
          nome={filhoDoPedido.nome}
          minutos={aberto.minutos}
          app={aberto.app}
          motivo={aberto.motivo}
          onDar={() => void responder(aberto.id, 'dado')}
          onNegar={() => void responder(aberto.id, 'negado')}
        />
      )}
      {p.pct < 100 && (
        <Pressable accessibilityRole="button" onPress={() => router.push('/passos')}>
          <Card style={{ gap: 8 }}>
            <Label style={{ color: colors.greenInk }}>{t('painel.passosCta', { feitos: p.feitos, total: p.total })}</Label>
            <ProgressBar value={p.pct / 100} />
          </Card>
        </Pressable>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
