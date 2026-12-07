import { useState } from 'react';
import { LayoutAnimation, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { Row } from '@/components/Row';
import { Stepper } from '@/components/Stepper';
import { Muted } from '@/components/Text';
import { Toggle } from '@/components/Toggle';
import { ajustarMinutos } from '@/features/combinados';
import { resumoGrupo } from '@/features/grupos';
import { ESTADOS, GRUPOS, pausaValendo } from '@/lib/grupos';
import { IDADE_REDES } from '@/lib/plano';
import type { Grupo, Grupos, RegraGrupo } from '@/lib/types';
import { colors, fonts } from '@/theme/tokens';

const EMOJI: Record<Grupo, string> = { redes: '📸', videos: '🎬', jogos: '🎮' };

type Props = {
  grupos: Grupos;
  idade?: number;
  /** Início da hora de dormir, se ligada: entra no resumo das redes. */
  dormirAs?: string;
  onChange: (g: Grupo, patch: Partial<RegraGrupo>) => void;
};

/**
 * A lista do que vai ser bloqueado, já preenchida. Cada grupo mostra exemplos
 * de apps e o resumo da regra; um toque abre o ajuste ali mesmo. Os sempre
 * liberados fecham a lista, sem chave.
 */
export function ListaGrupos({ grupos, idade, dormirAs, onChange }: Props) {
  const { t } = useTranslation();
  const [aberto, setAberto] = useState<Grupo | null>(null);

  const alternar = (g: Grupo) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setAberto((a) => (a === g ? null : g));
  };

  return (
    <Card style={styles.card}>
      {GRUPOS.map((g, i) => {
        const r = grupos[g];
        const on = aberto === g;
        return (
          <View key={g} style={[styles.bloco, i > 0 && styles.border]}>
            <Pressable
              testID={`grupo-${g}`}
              accessibilityRole="button"
              accessibilityState={{ expanded: on }}
              accessibilityHint={t('grupos.ajustar')}
              onPress={() => alternar(g)}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
              <Text style={styles.emoji} accessibilityElementsHidden importantForAccessibility="no">
                {EMOJI[g]}
              </Text>
              <View style={styles.texts}>
                <Text style={styles.nome}>{t(`grupos.${g}`)}</Text>
                <Muted style={styles.ex}>{t(`grupos.${g}Ex`)}</Muted>
                <Text style={[styles.resumo, r.estado === 'liberado' && styles.resumoLiberado]}>
                  {resumoGrupo(r, t, g === 'redes' && r.estado === 'limite' ? dormirAs : undefined)}
                </Text>
                {g === 'redes' && idade != null && idade < IDADE_REDES && <Text style={styles.aviso}>{t('grupos.redesIdade')}</Text>}
              </View>
              <Text style={[styles.chev, on && styles.chevOn]}>›</Text>
            </Pressable>

            {on && (
              <View style={styles.ajuste}>
                <View style={styles.chips} accessibilityRole="radiogroup">
                  {ESTADOS.map((e) => (
                    <Chip key={e} label={t(`grupos.estados.${e}`)} selected={r.estado === e} onPress={() => onChange(g, { estado: e })} />
                  ))}
                </View>
                {r.estado === 'limite' && (
                  <>
                    <View style={styles.between}>
                      <Muted>{t('grupos.porDiaLb')}</Muted>
                      <Stepper
                        minutos={r.minutos}
                        labelMenos={t('grupos.menos')}
                        labelMais={t('grupos.mais')}
                        onChange={(d) => onChange(g, { minutos: ajustarMinutos(r.minutos, d) })}
                      />
                    </View>
                    {r.minutosFds != null && (
                      <View style={styles.between}>
                        <Muted>{t('grupos.fdsLb')}</Muted>
                        <Stepper
                          minutos={r.minutosFds}
                          labelMenos={t('grupos.menos')}
                          labelMais={t('grupos.mais')}
                          onChange={(d) => onChange(g, { minutosFds: ajustarMinutos(r.minutosFds!, d) })}
                        />
                      </View>
                    )}
                    <Row label={t('grupos.pausa')} right={<Toggle label={t('grupos.pausa')} value={pausaValendo(r)} onChange={(v) => onChange(g, { pausa: v })} />} />
                  </>
                )}
              </View>
            )}
          </View>
        );
      })}
      <View style={[styles.row, styles.border]}>
        <Text style={styles.emoji} accessibilityElementsHidden importantForAccessibility="no">
          ✅
        </Text>
        <View style={styles.texts}>
          <Text style={styles.nome}>{t('grupos.sempre')}</Text>
          <Muted style={styles.ex}>{t('grupos.sempreItens')}</Muted>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: 2, paddingHorizontal: 14 },
  bloco: { paddingVertical: 2 },
  border: { borderTopWidth: 1, borderTopColor: colors.ink08 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  pressed: { opacity: 0.7 },
  emoji: { fontSize: 24, width: 32, textAlign: 'center' },
  texts: { flex: 1, gap: 1 },
  nome: { fontFamily: fonts.inter600, fontSize: 15, color: colors.ink },
  ex: { fontSize: 12.5, lineHeight: 17 },
  resumo: { fontFamily: fonts.inter600, fontSize: 13, color: colors.greenInk, marginTop: 3 },
  resumoLiberado: { color: colors.ink60 },
  aviso: { fontFamily: fonts.inter500, fontSize: 12, color: colors.sandText, marginTop: 2 },
  chev: { fontSize: 22, color: colors.ink40, width: 16, textAlign: 'center' },
  chevOn: { transform: [{ rotate: '90deg' }] },
  ajuste: { gap: 10, paddingBottom: 14, paddingLeft: 44 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
