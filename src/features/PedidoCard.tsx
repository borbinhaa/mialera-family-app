import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { GhostButton, PrimaryButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { ExampleTag } from '@/components/ExampleTag';
import { Label, Muted } from '@/components/Text';
import { h } from '@/lib/format';
import { colors, fonts } from '@/theme/tokens';

type Props = {
  nome: string;
  minutos: number;
  app?: string;
  motivo?: string;
  exemplo?: boolean;
  onDar?: () => void;
  onNegar?: () => void;
};

export function PedidoCard({ nome, minutos, app, motivo, exemplo, onDar, onNegar }: Props) {
  const { t } = useTranslation();
  const tempo = h(minutos);
  return (
    <Card variant={exemplo ? 'default' : 'sand'} style={styles.card}>
      <View style={styles.between}>
        <Label style={!exemplo && { color: colors.sandInk }}>{t('painel.pedidoNovo')}</Label>
        {exemplo && <ExampleTag />}
      </View>
      <Text style={styles.text}>{app ? t('painel.pedidoTexto', { nome, tempo, app }) : t('painel.pedidoTextoSemApp', { nome, tempo })}</Text>
      {motivo ? <Muted style={{ fontSize: 13 }}>“{motivo}”</Muted> : null}
      <View style={styles.actions}>
        <View style={{ flex: 1 }}>
          <GhostButton outlined label={t('painel.agoraNao')} onPress={onNegar} testID="pedido-negar" />
        </View>
        <View style={{ flex: 1 }}>
          <PrimaryButton small label={t('painel.dar', { tempo })} onPress={onDar} testID="pedido-dar" />
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 10 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  text: { fontFamily: fonts.inter500, fontSize: 14.5, color: colors.ink },
  actions: { flexDirection: 'row', gap: 10 },
});
