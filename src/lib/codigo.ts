/**
 * Código de pareamento: 6 caracteres sem os que se confundem ao ditar ou
 * ler (0/O, 1/I/L). `rand` entra por parâmetro para o teste ser determinístico.
 */
export const ALFABETO = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const TAMANHO_CODIGO = 6;
/** Validade do código, em minutos. */
export const VALIDADE_CODIGO_MIN = 30;

export function gerarCodigo(rand: () => number = Math.random): string {
  let out = '';
  for (let i = 0; i < TAMANHO_CODIGO; i++) out += ALFABETO[Math.floor(rand() * ALFABETO.length) % ALFABETO.length];
  return out;
}

export function codigoValido(codigo: string): boolean {
  return codigo.length === TAMANHO_CODIGO && [...codigo].every((c) => ALFABETO.includes(c));
}
