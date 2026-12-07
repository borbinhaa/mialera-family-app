import { ajustarMinutos, MAX_MINUTOS, MIN_MINUTOS } from '../combinados';

it('respeita os limites do ajuste', () => {
  expect(ajustarMinutos(15, -15)).toBe(MIN_MINUTOS);
  expect(ajustarMinutos(MAX_MINUTOS, 15)).toBe(MAX_MINUTOS);
  expect(ajustarMinutos(60, 15)).toBe(75);
});
