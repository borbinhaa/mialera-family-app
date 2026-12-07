import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Bento } from '@/components/Bento';
import { PrimaryButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { ObHeader } from '@/components/ObHeader';
import { Screen } from '@/components/Screen';
import { H1, Muted } from '@/components/Text';
import { textoAnosEMeses } from '@/features/projecao';
import { h } from '@/lib/format';
import { limitePorDia } from '@/lib/plano';
import { anosDevolvidos, faixaDaIdade, projecaoAte18 } from '@/lib/projecao';
import { useFamilyStore } from '@/store/useFamilyStore';
import { colors, fonts } from '@/theme/tokens';

/**
 * A dor e a saída na mesma tela: o tempo até os 18 no ritmo do palpite e o que
 * o combinado sugerido para a idade devolve. Tudo marcado como conta do palpite.
 */
export default function Projecao() {
  const { t } = useTranslation();
  const { nome, idade, usoMin } = useFamilyStore((s) => s.rascunho);
  const faixa = faixaDaIdade(idade);
  const limite = limitePorDia(faixa);
  const p = projecaoAte18(usoMin, idade);
  const devolvidos = anosDevolvidos(usoMin, limite, idade);
  const ganha = Math.round(devolvidos * 12) > 0;

  return (
    <Screen
      header={<ObHeader progress={0.28} />}
      footer={<PrimaryButton testID="ob-projecao-continuar" label={t('onboarding.projecao.cta')} onPress={() => router.push('/jeito')} />}>
      <View style={styles.hero}>
        <Bento pose="front" size={110} />
      </View>
      <H1 style={styles.center}>{t('onboarding.projecao.titulo', { nome: nome.trim() })}</H1>

      <Card variant="dark" style={styles.dark}>
        <Text style={styles.big} testID="ob-projecao-total">{textoAnosEMeses(p.anosNoCelular, t)}</Text>
        <Text style={styles.caption}>{t('onboarding.projecao.legenda')}</Text>
        <View style={styles.divider} />
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{t('onboarding.projecao.diasAno', { count: p.diasPorAno })}</Text>
            <Text style={styles.statLabel}>{t('onboarding.projecao.diasAnoLb')}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{t('onboarding.projecao.horasSemana', { horas: p.horasPorSemana })}</Text>
            <Text style={styles.statLabel}>{t('onboarding.projecao.horasSemanaLb')}</Text>
          </View>
        </View>
      </Card>

      <Card variant="soft" style={styles.soft}>
        <Text style={styles.softTitle}>{t('onboarding.projecao.devolveTitulo', { tempo: h(limite) })}</Text>
        {ganha ? (
          <>
            <View style={styles.softRow}>
              <Text style={styles.softLabel}>{t('onboarding.projecao.devolveLb')}</Text>
              <Text style={styles.softValue}>{textoAnosEMeses(devolvidos, t)}</Text>
            </View>
            <Muted style={styles.small}>{t('onboarding.projecao.devolveFim')}</Muted>
          </>
        ) : (
          <Muted style={styles.small}>{t('onboarding.projecao.jaPerto', { faixa: t(`common.idadesLonga.${faixa}`) })}</Muted>
        )}
      </Card>

      <Muted style={[styles.center, styles.small]}>{t('onboarding.projecao.fonte')}</Muted>
      <Text style={styles.virada}>{t('onboarding.projecao.virada')}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center' },
  center: { textAlign: 'center' },
  dark: { alignItems: 'center', paddingVertical: 18 },
  big: { fontFamily: fonts.nunito800, fontSize: 32, lineHeight: 38, color: colors.paper, textAlign: 'center' },
  caption: { fontFamily: fonts.inter500, fontSize: 12.5, color: colors.greenLight, marginTop: 4, textAlign: 'center' },
  divider: { alignSelf: 'stretch', height: 1, backgroundColor: colors.paperBorder, marginVertical: 14 },
  stats: { flexDirection: 'row', alignSelf: 'stretch' },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  statValue: { fontFamily: fonts.nunito800, fontSize: 17, color: colors.paper },
  statLabel: { fontFamily: fonts.inter400, fontSize: 12, color: colors.paper60 },
  soft: { gap: 6, paddingVertical: 14 },
  softTitle: { fontFamily: fonts.inter600, fontSize: 12.5, color: colors.greenInk },
  softRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 10 },
  softLabel: { fontFamily: fonts.inter500, fontSize: 14, color: colors.ink, flexShrink: 1 },
  softValue: { fontFamily: fonts.nunito800, fontSize: 20, color: colors.greenInk },
  small: { fontSize: 12.5, lineHeight: 18 },
  virada: { fontFamily: fonts.nunito700, fontSize: 16, color: colors.ink, textAlign: 'center' },
});
