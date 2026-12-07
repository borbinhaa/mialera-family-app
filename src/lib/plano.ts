import type { Combinado, EstadoGrupo, FaixaIdade, Foco, Grupo, Grupos, TipoCombinado } from './types';

/**
 * Sugestões por faixa de idade. São um ponto de partida, editável depois: o
 * objetivo é o pai não começar do zero (e não ficar atrás dos limites por idade
 * que o Tempo de Uso da Apple passou a sugerir).
 */
const BASE: Record<
  FaixaIdade,
  { porDia: number; dormir: [string, string]; redes: number; videos: number; jogos: number; jogosFds: number }
> = {
  ate9: { porDia: 60, dormir: ['20:00', '7:00'], redes: 30, videos: 30, jogos: 30, jogosFds: 60 },
  '10a12': { porDia: 120, dormir: ['21:30', '7:00'], redes: 60, videos: 60, jogos: 60, jogosFds: 120 },
  '13a15': { porDia: 150, dormir: ['22:30', '6:30'], redes: 60, videos: 75, jogos: 90, jogosFds: 150 },
  '16mais': { porDia: 180, dormir: ['23:30', '6:30'], redes: 90, videos: 90, jogos: 120, jogosFds: 180 },
};

const ESCOLA: [string, string] = ['7:30', '12:30'];
const JANTAR: [string, string] = ['19:30', '20:30'];

/** Idade mínima que a maioria das redes sociais pede nos termos de uso. */
export const IDADE_REDES = 13;

/** O limite por dia sugerido para a faixa (a projeção do onboarding compara o palpite com ele). */
export function limitePorDia(faixa: FaixaIdade): number {
  return BASE[faixa].porDia;
}

/** O combinado de tempo total ou de horário que cada objetivo liga. Jogos e vídeos ligam grupos. */
export function combinadoDoFoco(foco: Foco): TipoCombinado | null {
  switch (foco) {
    case 'tempo':
    case 'brigas':
      return 'porDia';
    case 'dormir':
      return 'dormir';
    case 'escola':
      return 'escola';
    case 'familia':
      return 'jantar';
    case 'jogos':
    case 'videosRedes':
      return null;
  }
}

/** Os grupos de apps que cada objetivo põe em limite. */
export function gruposDoFoco(foco: Foco): Grupo[] {
  if (foco === 'jogos') return ['jogos'];
  if (foco === 'videosRedes') return ['videos', 'redes'];
  return [];
}

function combinadosDosFocos(focos: readonly Foco[]): TipoCombinado[] {
  return [...new Set(focos.map(combinadoDoFoco).filter((c): c is TipoCombinado => c !== null))];
}

/**
 * Combinados do plano. O limite por dia vale sempre (é o teto de tudo); os
 * outros ligam pelos objetivos marcados e ficam na ordem dos toques. O que
 * nenhum objetivo ligou aparece desligado, no fim, para o pai ligar se quiser.
 */
export function sugerirPlano(faixa: FaixaIdade, focos: readonly Foco[]): Combinado[] {
  const b = BASE[faixa];
  const ordem = combinadosDosFocos(focos);
  const todos: Combinado[] = [
    { id: 'porDia', minutos: b.porDia, ligado: true },
    { id: 'dormir', inicio: b.dormir[0], fim: b.dormir[1], ligado: ordem.includes('dormir') },
    { id: 'escola', inicio: ESCOLA[0], fim: ESCOLA[1], diasUteis: true, ligado: ordem.includes('escola') },
    { id: 'jantar', inicio: JANTAR[0], fim: JANTAR[1], ligado: ordem.includes('jantar') },
  ];
  const pos = (c: Combinado) => {
    const i = ordem.indexOf(c.id);
    return i === -1 ? ordem.length + (c.ligado ? 0 : 1) : i;
  };
  // sort é estável: dentro do mesmo peso, fica a ordem padrão.
  return [...todos].sort((a, b) => pos(a) - pos(b));
}

/**
 * Regras por grupo de apps. Entram em limite os grupos dos objetivos marcados;
 * os outros começam liberados (e continuam dentro do limite por dia). Abaixo de
 * 13 anos, redes sociais começam bloqueadas, pela idade mínima das próprias redes.
 */
export function sugerirGrupos(faixa: FaixaIdade, idade: number, focos: readonly Foco[]): Grupos {
  const b = BASE[faixa];
  const comLimite = new Set(focos.flatMap(gruposDoFoco));
  const estado = (g: Grupo): EstadoGrupo => (comLimite.has(g) ? 'limite' : 'liberado');
  return {
    redes: { estado: idade < IDADE_REDES ? 'bloqueado' : estado('redes'), minutos: b.redes, pausa: true },
    videos: { estado: estado('videos'), minutos: b.videos, pausa: true },
    jogos: { estado: estado('jogos'), minutos: b.jogos, minutosFds: b.jogosFds, pausa: true },
  };
}

export function combinadosLigados(combinados: readonly Combinado[]): number {
  return combinados.filter((c) => c.ligado).length;
}

/** Quantas regras o plano tem valendo: combinados ligados mais grupos com limite ou bloqueio. */
export function regrasAtivas(combinados: readonly Combinado[], grupos: Grupos): number {
  return combinadosLigados(combinados) + Object.values(grupos).filter((g) => g.estado !== 'liberado').length;
}
