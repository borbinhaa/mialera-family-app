import { pausaValendo } from '../grupos';

it('pausa só vale com limite', () => {
  expect(pausaValendo({ estado: 'limite', minutos: 60, pausa: true })).toBe(true);
  expect(pausaValendo({ estado: 'bloqueado', minutos: 60, pausa: true })).toBe(false);
  expect(pausaValendo({ estado: 'liberado', minutos: 60, pausa: true })).toBe(false);
});
