/**
 * Checklist de primeiros passos depois da compra. Começa com 3 de 5 feitos
 * (efeito do progresso iniciado) e deixa em aberto o que leva o pai ao valor:
 * ligar o celular do filho.
 */
export type PassoId = 'familia' | 'plano' | 'assinatura' | 'parear' | 'avisos';

export type EstadoPassos = { assinante: boolean; pareado: boolean; avisos: boolean };

export function passos(e: EstadoPassos): { id: PassoId; feito: boolean }[] {
  return [
    { id: 'familia', feito: true },
    { id: 'plano', feito: true },
    { id: 'assinatura', feito: e.assinante },
    { id: 'parear', feito: e.pareado },
    { id: 'avisos', feito: e.avisos },
  ];
}

export function progresso(e: EstadoPassos): { feitos: number; total: number; pct: number } {
  const lista = passos(e);
  const feitos = lista.filter((p) => p.feito).length;
  return { feitos, total: lista.length, pct: Math.round((feitos / lista.length) * 100) };
}
