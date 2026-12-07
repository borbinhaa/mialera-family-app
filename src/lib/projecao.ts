import type { FaixaIdade } from './types';

/**
 * Palpite de uso e projeção até os 18 anos (onboarding). Tudo sai do palpite do
 * responsável: o celular do filho ainda não está ligado, e no iPhone o uso
 * detalhado nem sai do aparelho dele. A tela diz isso.
 */
export const IDADE_LIMITE = 18;
export const IDADE_MIN = 4;
export const IDADE_MAX = 17;
export const IDADE_PADRAO = 11;

export const USO_MIN = 30;
export const USO_MAX = 12 * 60;
export const USO_PASSO = 30;
export const USO_PADRAO = 6 * 60;

const MIN_POR_DIA = 24 * 60;

export function faixaDaIdade(idade: number): FaixaIdade {
  if (idade <= 9) return 'ate9';
  if (idade <= 12) return '10a12';
  if (idade <= 15) return '13a15';
  return '16mais';
}

export function ajustarIdade(idade: number, delta: number): number {
  return Math.min(IDADE_MAX, Math.max(IDADE_MIN, idade + delta));
}

export function ajustarUso(minutos: number, delta: number): number {
  return Math.min(USO_MAX, Math.max(USO_MIN, minutos + delta));
}

/**
 * Tempo de celular até os 18 em anos corridos (dias de 24 horas), mais as
 * medidas do dia a dia que deixam o número palpável.
 */
export function projecaoAte18(minPorDia: number, idade: number) {
  const anosRestantes = Math.max(0, IDADE_LIMITE - idade);
  return {
    anosRestantes,
    anosNoCelular: (minPorDia * anosRestantes) / MIN_POR_DIA,
    diasPorAno: Math.round((minPorDia * 365) / MIN_POR_DIA),
    horasPorSemana: Math.round((minPorDia * 7) / 60),
  };
}

/** Quanto o limite diário devolve até os 18, contra o palpite. Zero se o palpite já cabe no limite. */
export function anosDevolvidos(minPorDia: number, limitePorDia: number, idade: number): number {
  return projecaoAte18(Math.max(0, minPorDia - limitePorDia), idade).anosNoCelular;
}

/** Anos e meses arredondados ao mês: 2,46 → { anos: 2, meses: 6 }. */
export function anosEMeses(anos: number): { anos: number; meses: number } {
  const total = Math.round(anos * 12);
  return { anos: Math.floor(total / 12), meses: total % 12 };
}
