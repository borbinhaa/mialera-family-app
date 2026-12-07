import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Avatar } from '@/components/Avatar';
import { PrimaryButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { Row } from '@/components/Row';
import { Screen } from '@/components/Screen';
import { Stepper } from '@/components/Stepper';
import { H2, Label, Muted } from '@/components/Text';
import { Toggle } from '@/components/Toggle';
import { ajustarMinutos, rotuloCombinado, valorCombinado } from '@/features/combinados';
import { textoIdade } from '@/features/filho';
import { ListaGrupos } from '@/features/ListaGrupos';
import { useFilho } from '@/hooks/useFilho';
import { useFamilyStore } from '@/store/useFamilyStore';
import { colors } from '@/theme/tokens';

export default function FilhoDetalhe() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const filho = useFilho(id);
  const atualizar = useFamilyStore((s) => s.atualizarCombinado);
  const setPode = useFamilyStore((s) => s.setPodePedirTempo);
  const atualizarGrupo = useFamilyStore((s) => s.atualizarGrupo);
  if (!filho) return null;

  return (
    <Screen bg="flat">
      <View style={styles.head}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('common.voltar')} hitSlop={12} onPress={() => router.back()}>
          <Text style={styles.chev}>‹</Text>
        </Pressable>
        <Avatar nome={filho.nome} />
        <View style={{ flex: 1 }}>
          <H2>{filho.nome}</H2>
          <Muted style={{ fontSize: 12.5 }}>{textoIdade(filho, t)}</Muted>
        </View>
      </View>
      {!filho.pareadoEm && (
        <Card variant="soft" style={{ gap: 10 }}>
          <Muted style={{ color: colors.greenInk }}>{t('filho.dadosDepois', { nome: filho.nome })}</Muted>
          <PrimaryButton small label={t('painel.ligarCta')} onPress={() => router.push('/parear')} />
        </Card>
      )}
      <Label>{t('filho.combinados')}</Label>
      {filho.combinados.map((c) => (
        <Card key={c.id} style={{ gap: 6, paddingVertical: 10 }}>
          <Row first label={rotuloCombinado(c, t)} right={<Toggle label={rotuloCombinado(c, t)} value={c.ligado} onChange={(v) => atualizar(filho.id, c.id, { ligado: v })} />} />
          {c.ligado && c.minutos != null && (
            <View style={styles.between}>
              <Muted>{t('common.porDiaLb')}</Muted>
              <Stepper minutos={c.minutos} labelMenos="−15 min" labelMais="+15 min" onChange={(d) => atualizar(filho.id, c.id, { minutos: ajustarMinutos(c.minutos!, d) })} />
            </View>
          )}
          {c.ligado && c.minutos == null && <Muted>{valorCombinado(c, t)}</Muted>}
        </Card>
      ))}
      <Label>{t('filho.grupos')}</Label>
      <ListaGrupos
        grupos={filho.grupos}
        idade={filho.idade}
        dormirAs={filho.combinados.find((c) => c.id === 'dormir' && c.ligado)?.inicio}
        onChange={(g, patch) => atualizarGrupo(filho.id, g, patch)}
      />
      <Card style={{ paddingVertical: 4 }}>
        <Row first label={t('combinados.podePedir')} right={<Toggle label={t('combinados.podePedir')} value={filho.podePedirTempo} onChange={(v) => setPode(filho.id, v)} />} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  chev: { fontSize: 30, color: colors.ink60, paddingRight: 4 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
