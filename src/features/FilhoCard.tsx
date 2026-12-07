import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Avatar } from '@/components/Avatar';
import { PrimaryButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { Pill } from '@/components/Pill';
import { ProgressBar } from '@/components/ProgressBar';
import { H2, Muted } from '@/components/Text';
import { rotuloCombinado, valorCombinado } from '@/features/combinados';
import type { Filho } from '@/lib/types';
import { textoIdade } from '@/features/filho';

/**
 * O cartão de um filho no painel. Sem dado de uso inventado: enquanto a API da
 * família não existe, mostra o principal combinado e se o celular já foi ligado.
 */
export function FilhoCard({ filho, onLigar }: { filho: Filho; onLigar?: () => void }) {
  const { t } = useTranslation();
  const principal = filho.combinados.find((c) => c.ligado) ?? filho.combinados[0];
  const dormir = filho.combinados.find((c) => c.id === 'dormir' && c.ligado);
  const pareado = !!filho.pareadoEm;
  return (
    <Card style={styles.card}>
      <View style={styles.between}>
        <View style={styles.row}>
          <Avatar nome={filho.nome} />
          <View>
            <H2>{filho.nome}</H2>
            <Muted style={styles.small}>
              {t('painel.anos', { faixa: textoIdade(filho, t), plataforma: t(`common.plataformas.${filho.plataforma}`) })}
            </Muted>
          </View>
        </View>
        <Pill tone={pareado ? 'green' : 'teal'} label={pareado ? t('painel.noCombinado') : t('painel.faltaLigar')} />
      </View>
      <ProgressBar value={0} />
      <View style={styles.between}>
        <Muted style={styles.small}>{`${rotuloCombinado(principal, t)}: ${valorCombinado(principal, t)}`}</Muted>
        {dormir?.inicio && <Muted style={styles.small}>{t('painel.dormirAs', { hora: dormir.inicio })}</Muted>}
      </View>
      {!pareado && onLigar && <PrimaryButton small testID="painel-ligar" label={t('painel.ligarCta')} onPress={onLigar} />}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  small: { fontSize: 12.5 },
});
