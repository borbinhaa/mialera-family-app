import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Avatar } from '@/components/Avatar';
import { PrimaryButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { Pill } from '@/components/Pill';
import { ProgressBar } from '@/components/ProgressBar';
import { H2, Muted } from '@/components/Text';
import { rotuloCombinado, valorCombinado } from '@/features/combinados';
import { chaveDia, h } from '@/lib/format';
import type { EstadoHoje, Filho } from '@/lib/types';
import { textoIdade } from '@/features/filho';

const TOM: Record<EstadoHoje, 'green' | 'teal' | 'sand'> = {
  no_combinado: 'green',
  dormindo: 'teal',
  escola: 'teal',
  jantar: 'teal',
  tempo_acabou: 'sand',
};

/**
 * O cartão de um filho no painel. Sem dado de uso inventado: o uso e o estado
 * só aparecem quando o celular do filho contou o dia de hoje; antes disso,
 * mostra o principal combinado e se o celular já foi ligado.
 */
export function FilhoCard({ filho, onLigar }: { filho: Filho; onLigar?: () => void }) {
  const { t } = useTranslation();
  const principal = filho.combinados.find((c) => c.ligado) ?? filho.combinados[0];
  const dormir = filho.combinados.find((c) => c.id === 'dormir' && c.ligado);
  const pareado = !!filho.pareadoEm;
  const hoje = pareado && filho.hoje?.dia === chaveDia(new Date()) ? filho.hoje : undefined;
  const porDia = filho.combinados.find((c) => c.id === 'porDia' && c.ligado)?.minutos;
  const pill = !pareado
    ? { tone: 'teal' as const, label: t('painel.faltaLigar') }
    : hoje
      ? { tone: TOM[hoje.estado], label: t(`painel.estados.${hoje.estado}`) }
      : { tone: 'green' as const, label: t('painel.noCombinado') };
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
        <Pill tone={pill.tone} label={pill.label} />
      </View>
      <ProgressBar value={hoje && porDia ? hoje.usadoMin / porDia : 0} tone={hoje?.estado === 'tempo_acabou' ? 'sand' : 'green'} />
      {hoje && porDia ? <Muted style={styles.small}>{t('painel.usoHoje', { usado: h(hoje.usadoMin), total: h(porDia) })}</Muted> : null}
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
