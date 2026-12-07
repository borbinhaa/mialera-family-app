import type { TFunction } from 'i18next';

import type { Filho } from '@/lib/types';

/** "11 anos" quando a idade é conhecida; a faixa para filhos salvos antes dela. */
export function textoIdade(filho: Pick<Filho, 'idade' | 'faixa'>, t: TFunction): string {
  return filho.idade != null ? t('common.anos', { count: filho.idade }) : t(`common.idadesLonga.${filho.faixa}`);
}
