import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Bento } from '@/components/Bento';
import { PrimaryButton } from '@/components/Buttons';
import { ObHeader } from '@/components/ObHeader';
import { Screen } from '@/components/Screen';
import { H1, Muted } from '@/components/Text';
import { h } from '@/lib/format';
import { PET_NAME } from '@/lib/constants';
import { useFilho } from '@/hooks/useFilho';
import { colors, fonts } from '@/theme/tokens';

export default function Previa() {
  const { t } = useTranslation();
  const filho = useFilho();
  if (!filho) return null;
  // O escudo mostra a regra de vídeos quando ela existe; se não, o limite do dia.
  const videos = filho.grupos.videos.estado === 'limite' ? filho.grupos.videos : null;
  const porDia = filho.combinados.find((c) => c.id === 'porDia');
  return (
    <Screen header={<ObHeader progress={0.75} />} footer={<PrimaryButton testID="ob-previa-continuar" label={t('common.continuar')} onPress={() => router.push('/paywall')} />}>
      <H1 style={styles.center}>{t('onboarding.previa.titulo', { nome: filho.nome })}</H1>
      <View style={styles.phone} accessible accessibilityLabel={t('onboarding.previa.escudoTitulo')}>
        <Bento pose="content" size={80} />
        <Text style={styles.shTitle}>{t('onboarding.previa.escudoTitulo')}</Text>
        <Text style={styles.shBody}>{videos
            ? t('onboarding.previa.escudoCorpo', { tempo: h(videos.minutos) })
            : t('onboarding.previa.escudoCorpoDia', { tempo: h(porDia?.minutos ?? 60) })}</Text>
        <View style={styles.shActions}>
          <View style={styles.shBtn}>
            <Text style={styles.shBtnTxt}>{t('onboarding.previa.escudoAbrir')}</Text>
          </View>
          <Text style={styles.shGhost}>{t('onboarding.previa.escudoDeixa')}</Text>
        </View>
      </View>
      <Muted style={styles.center}>{t('onboarding.previa.corpo', { petName: PET_NAME })}</Muted>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  phone: { alignSelf: 'center', width: 220, height: 360, borderRadius: 30, borderWidth: 6, borderColor: '#1c2320', backgroundColor: '#E6EAE3', alignItems: 'center', paddingTop: 54, paddingHorizontal: 14, gap: 8 },
  shTitle: { fontFamily: fonts.nunito800, fontSize: 18, color: colors.ink },
  shBody: { fontFamily: fonts.inter400, fontSize: 12.5, color: colors.ink60, textAlign: 'center' },
  shActions: { position: 'absolute', left: 12, right: 12, bottom: 16, gap: 6, alignItems: 'center' },
  shBtn: { alignSelf: 'stretch', height: 36, borderRadius: 18, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
  shBtnTxt: { fontFamily: fonts.nunito700, fontSize: 13, color: '#fff' },
  shGhost: { fontFamily: fonts.inter600, fontSize: 12, color: colors.ink60 },
});
