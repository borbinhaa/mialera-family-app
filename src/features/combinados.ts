import type { TFunction } from 'i18next';

import { h, janela } from '@/lib/format';
import type { Combinado } from '@/lib/types';

export function rotuloCombinado(c: Combinado, t: TFunction): string {
  return t(`combinados.${c.id}`);
}

/** Valor curto do combinado: "1h", "21:30 às 7:00", "seg a sex". */
export function valorCombinado(c: Combinado, t: TFunction): string {
  if (c.minutos != null) return h(c.minutos);
  if (c.diasUteis) return t('common.segSex');
  if (c.inicio && c.fim) return janela(c.inicio, c.fim, t('common.as'));
  return '';
}

/** Limites dos passos de 15 min no ajuste de tempo. */
export const MIN_MINUTOS = 15;
export const MAX_MINUTOS = 360;
export const PASSO_MINUTOS = 15;

export function ajustarMinutos(atual: number, delta: number): number {
  return Math.max(MIN_MINUTOS, Math.min(MAX_MINUTOS, atual + delta));
}
