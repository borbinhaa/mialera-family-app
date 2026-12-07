import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Avatar } from '@/components/Avatar';
import { PrimaryButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { LockIcon } from '@/components/icons';
import { Pill } from '@/components/Pill';
import { PlanOption } from '@/components/PlanOption';
import { Screen } from '@/components/Screen';
import { H1, H2, Muted } from '@/components/Text';
import { DIAS_TESTE, PRECO_ANUAL, PRECO_ANUAL_MES, PRECO_MENSAL } from '@/lib/config';
import { PET_NAME } from '@/lib/constants';
import { regrasAtivas } from '@/lib/plano';
import { useFilho } from '@/hooks/useFilho';
import { useFamilyStore } from '@/store/useFamilyStore';
import { colors, fonts } from '@/theme/tokens';

/**
 * Hard paywall: sem botão de fechar. Aparece quando o plano está pronto e
 * falta só levá-lo ao celular do filho (porta no momento do valor). O anual
 * vem marcado; o mensal sem teste é a isca. O valor cobrado fica em destaque
 * (regra 3.1.2(c) da Apple, motivo da recusa da 1.6.0 do Mialera).
 *
 * A compra ainda é simulada: a loja (RevenueCat) entra com os produtos da família.
 */
export default function Paywall() {
  const { t } = useTranslation();
  const filho = useFilho();
  const plano = useFamilyStore((s) => s.planoEscolhido);
  const escolher = useFamilyStore((s) => s.escolherPlano);
  const assinar = useFamilyStore((s) => s.assinar);
  if (!filho) return null;
  const n = regrasAtivas(filho.combinados, filho.grupos);

  const comprar = () => {
    assinar();
    router.replace('/criar-conta');
  };

  return (
    <Screen
      bg="flat"
      footer={
        <>
          <PrimaryButton testID="paywall-comprar" label={t('onboarding.paywall.cta', { nome: filho.nome })} onPress={comprar} />
          <Muted style={styles.terms}>
            {plano === 'anual'
              ? t('onboarding.paywall.termosAnual', { dias: DIAS_TESTE, preco: PRECO_ANUAL })
              : t('onboarding.paywall.termosMensal', { preco: PRECO_MENSAL })}
          </Muted>
          <Muted style={styles.terms}>{t('onboarding.paywall.links')}</Muted>
        </>
      }>
      <Card style={styles.planCard}>
        <Avatar nome={filho.nome} size={34} />
        <View style={{ flex: 1 }}>
          <Text style={styles.planTitle}>{t('onboarding.paywall.planoDo', { nome: filho.nome })}</Text>
          <Muted style={{ fontSize: 12.5 }}>{t('onboarding.paywall.prontos', { count: n })}</Muted>
        </View>
        <LockIcon color={colors.ink50} />
      </Card>
      <H1 style={{ fontSize: 22, lineHeight: 26 }}>{t('onboarding.paywall.titulo', { nome: filho.nome })}</H1>
      <View style={{ gap: 8 }}>
        <Beneficio forte texto={t('onboarding.paywall.b1')} />
        <Beneficio texto={t('onboarding.paywall.b2')} />
        <Beneficio forte texto={t('onboarding.paywall.b3', { petName: PET_NAME })} />
      </View>
      <PlanOption testID="plano-anual" selected={plano === 'anual'} onPress={() => escolher('anual')}>
        <View style={styles.between}>
          <H2>{t('onboarding.paywall.anual')}</H2>
          <Pill label={t('onboarding.paywall.teste', { dias: DIAS_TESTE })} />
        </View>
        <Text style={styles.price}>{t('onboarding.paywall.anualPreco', { preco: PRECO_ANUAL })}</Text>
        <Muted style={{ fontSize: 12 }}>{t('onboarding.paywall.anualMes', { preco: PRECO_ANUAL_MES })}</Muted>
      </PlanOption>
      <PlanOption testID="plano-mensal" selected={plano === 'mensal'} onPress={() => escolher('mensal')}>
        <H2 style={{ fontSize: 15 }}>{t('onboarding.paywall.mensal')}</H2>
        <Muted style={{ fontSize: 12.5 }}>{t('onboarding.paywall.mensalPreco', { preco: PRECO_MENSAL })}</Muted>
      </PlanOption>
    </Screen>
  );
}

function Beneficio({ texto, forte }: { texto: string; forte?: boolean }) {
  return (
    <View style={styles.benefit}>
      <View style={styles.check}>
        <Text style={styles.checkTxt}>✓</Text>
      </View>
      <Text style={[styles.benefitTxt, forte ? styles.forte : styles.fraco]}>{texto}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  planCard: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  planTitle: { fontFamily: fonts.inter600, fontSize: 14, color: colors.ink },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  price: { fontFamily: fonts.inter600, fontSize: 14, color: colors.ink },
  terms: { textAlign: 'center', fontSize: 11.5, lineHeight: 16 },
  benefit: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  check: { width: 24, height: 24, borderRadius: 8, backgroundColor: colors.greenSoft, alignItems: 'center', justifyContent: 'center' },
  checkTxt: { color: colors.greenDeep, fontFamily: fonts.inter700, fontSize: 12 },
  benefitTxt: { flex: 1, fontSize: 14 },
  forte: { fontFamily: fonts.inter600, color: colors.ink },
  fraco: { fontFamily: fonts.inter400, color: colors.ink60 },
});
