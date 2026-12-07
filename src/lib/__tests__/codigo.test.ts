import { ALFABETO, codigoValido, gerarCodigo } from '../codigo';

it('gera 6 caracteres do alfabeto sem ambíguos', () => {
  let i = 0;
  const seq = [0, 0.5, 0.99, 0.1, 0.7, 0.3];
  const c = gerarCodigo(() => seq[i++]);
  expect(c).toHaveLength(6);
  expect(codigoValido(c)).toBe(true);
  expect(ALFABETO).not.toMatch(/[01OIL]/);
});

it('rejeita códigos inválidos', () => {
  expect(codigoValido('ABC')).toBe(false);
  expect(codigoValido('ABCDE0')).toBe(false);
});
