import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { GhostButton, PrimaryButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { H1, H2, Label, Muted } from '@/components/Text';
import { passos, progresso } from '@/lib/passos';
import { useFilho } from '@/hooks/useFilho';
import { useFamilyStore } from '@/store/useFamilyStore';
import { colors, fonts } from '@/theme/tokens';

/**
 * Checklist depois da compra: já começa com 3 de 5 feitos (progresso iniciado)
 * e deixa aberto o passo que dá valor ao pai, ligar o celular do filho
 * (efeito Zeigarnik). Daqui em diante o app abre direto no painel.
 */
export default function Passos() {
  const { t } = useTranslation();
  const filho = useFilho();
  const assinante = useFamilyStore((s) => s.assinante);
  const avisos = useFamilyStore((s) => s.avisos);
  const ativarAvisos = useFamilyStore((s) => s.ativarAvisos);
  const concluir = useFamilyStore((s) => s.concluirOnboarding);
  // Chamado dentro de um bloco: com o persist, a ação devolve uma Promise, e um
  // efeito só pode devolver a função de limpeza.
  useEffect(() => {
    concluir();
  }, [concluir]);
  if (!filho) return null;
  const nome = filho.nome;
  const estado = { assinante, pareado: !!filho.pareadoEm, avisos };
  const p = progresso(estado);

  return (
    <Screen>
      <H1>{t('onboarding.passos.titulo')}</H1>
      <Card style={{ gap: 8 }}>
        <View style={styles.between}>
          <Label>{t('onboarding.passos.feitos', { feitos: p.feitos, total: p.total })}</Label>
          <Label style={{ color: colors.greenInk }}>{`${p.pct}%`}</Label>
        </View>
        <ProgressBar value={p.pct / 100} />
        {passos(estado).map((item, i) => (
          <View key={item.id} style={[styles.item, i > 0 && styles.border]}>
            <View style={[styles.dot, !item.feito && styles.dotOpen]}>{item.feito && <Text style={styles.checkTxt}>✓</Text>}</View>
            <Text
              onPress={item.id === 'avisos' && !item.feito ? ativarAvisos : undefined}
              style={[styles.itemTxt, item.feito && styles.done, item.id === 'parear' && !item.feito && styles.strong]}>
              {t(`onboarding.passos.${item.id}`, { nome })}
            </Text>
          </View>
        ))}
      </Card>
      {!filho.pareadoEm && (
        <Card variant="soft" style={{ gap: 10 }}>
          <H2 style={{ color: colors.greenInk }}>{t('onboarding.passos.cardTitulo', { nome })}</H2>
          <Muted style={{ color: colors.greenInk }}>{t('onboarding.passos.cardCorpo')}</Muted>
          <PrimaryButton small testID="passos-ligar" label={t('onboarding.passos.cardCta')} onPress={() => router.push('/parear')} />
        </Card>
      )}
      <GhostButton testID="passos-depois" label={t('onboarding.passos.depois')} onPress={() => router.replace('/(tabs)')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46 },
  border: { borderTopWidth: 1, borderTopColor: colors.ink08 },
  dot: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
  dotOpen: { backgroundColor: colors.bgCard, borderWidth: 1.5, borderColor: colors.ink14 },
  checkTxt: { color: '#fff', fontFamily: fonts.inter700, fontSize: 12 },
  itemTxt: { flex: 1, fontFamily: fonts.inter500, fontSize: 14.5, color: colors.ink },
  done: { color: colors.ink50, textDecorationLine: 'line-through' },
  strong: { fontFamily: fonts.inter600 },
});
