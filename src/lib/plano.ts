import type { Combinado, FaixaIdade, Foco } from './types';

/**
 * Combinados sugeridos por faixa de idade. São um ponto de partida, editável
 * depois: o objetivo é o pai não começar do zero (e não ficar atrás dos limites
 * por idade que o Tempo de Uso da Apple passou a sugerir).
 */
const BASE: Record<FaixaIdade, { porDia: number; videosJogos: number; dormir: [string, string] }> = {
  ate9: { porDia: 60, videosJogos: 30, dormir: ['20:00', '7:00'] },
  '10a12': { porDia: 120, videosJogos: 60, dormir: ['21:30', '7:00'] },
  '13a15': { porDia: 150, videosJogos: 90, dormir: ['22:30', '6:30'] },
  '16mais': { porDia: 180, videosJogos: 120, dormir: ['23:30', '6:30'] },
};

const ESCOLA: [string, string] = ['7:30', '12:30'];

/** O combinado que o foco escolhido no onboarding vira, e que vai para o topo. */
export function combinadoPrincipal(foco: Foco): Combinado['id'] {
  switch (foco) {
    case 'videosJogos':
      return 'videosJogos';
    case 'dormir':
      return 'dormir';
    case 'escola':
      return 'escola';
    case 'brigas':
      return 'porDia';
  }
}

/**
 * Monta o plano inicial: tudo ligado por padrão (o padrão é a decisão que o
 * produto toma pelo usuário) e o combinado do foco em primeiro lugar.
 */
export function sugerirPlano(faixa: FaixaIdade, foco: Foco): Combinado[] {
  const b = BASE[faixa];
  const todos: Combinado[] = [
    { id: 'videosJogos', minutos: b.videosJogos, pausa: true, ligado: true },
    { id: 'porDia', minutos: b.porDia, ligado: true },
    { id: 'dormir', inicio: b.dormir[0], fim: b.dormir[1], ligado: true },
    { id: 'escola', inicio: ESCOLA[0], fim: ESCOLA[1], diasUteis: true, ligado: true },
  ];
  const principal = combinadoPrincipal(foco);
  return [...todos.filter((c) => c.id === principal), ...todos.filter((c) => c.id !== principal)];
}

export function combinadosLigados(combinados: readonly Combinado[]): number {
  return combinados.filter((c) => c.ligado).length;
}
