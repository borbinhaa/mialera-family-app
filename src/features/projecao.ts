import type { TFunction } from 'i18next';

import { anosEMeses } from '@/lib/projecao';

/**
 * "1 ano e 2 meses" · "7 meses" · "menos de 1 mês". Anos e meses têm plural
 * próprio, então cada metade sai de uma chave e a emenda é outra chave.
 */
export function textoAnosEMeses(anos: number, t: TFunction): string {
  const am = anosEMeses(anos);
  const a = am.anos > 0 ? t('common.anos', { count: am.anos }) : '';
  const m = am.meses > 0 ? t('common.meses', { count: am.meses }) : '';
  if (a && m) return t('common.anosEMeses', { anos: a, meses: m });
  return a || m || t('common.menosDeUmMes');
}
