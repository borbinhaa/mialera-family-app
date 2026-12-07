import type { TFunction } from 'i18next';

import { h } from '@/lib/format';
import type { RegraGrupo } from '@/lib/types';

/**
 * Resumo de uma linha da regra do grupo: "1h por dia, 2h no fim de semana",
 * "Bloqueado o dia todo". `dormirAs` acrescenta "bloqueado depois das 21:30"
 * quando a hora de dormir está ligada.
 */
export function resumoGrupo(r: RegraGrupo, t: TFunction, dormirAs?: string): string {
  if (r.estado === 'bloqueado') return t('grupos.resumo.bloqueado');
  if (r.estado === 'liberado') return t('grupos.resumo.liberado');
  const resumo =
    r.minutosFds != null && r.minutosFds !== r.minutos
      ? t('grupos.resumo.limiteFds', { tempo: h(r.minutos), fds: h(r.minutosFds) })
      : t('grupos.resumo.limite', { tempo: h(r.minutos) });
  return dormirAs ? t('grupos.resumo.depoisDas', { resumo, hora: dormirAs }) : resumo;
}
