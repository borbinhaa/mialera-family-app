import type { EstadoGrupo, Grupo, RegraGrupo } from './types';

/** Ordem da lista na tela. */
export const GRUPOS: readonly Grupo[] = ['redes', 'videos', 'jogos'];
export const ESTADOS: readonly EstadoGrupo[] = ['limite', 'bloqueado', 'liberado'];

/** Pausa só faz sentido quando o grupo abre com limite. */
export function pausaValendo(r: RegraGrupo): boolean {
  return r.estado === 'limite' && r.pausa;
}
