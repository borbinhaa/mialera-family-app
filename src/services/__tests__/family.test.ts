jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

import { codigoValido } from '@/lib/codigo';
import { MockFamilyService } from '../family';

it('cria convite válido e avisa ao parear', async () => {
  const s = new MockFamilyService();
  const c = await s.criarConvite('f1');
  expect(codigoValido(c.codigo)).toBe(true);
  const cb = jest.fn();
  const sair = s.aoParear(c, cb);
  expect(s.simularPareamento('ZZZZZZ')).toBe(false);
  expect(s.simularPareamento(c.codigo)).toBe(true);
  expect(cb).toHaveBeenCalledTimes(1);
  sair();
  s.simularPareamento(c.codigo);
  expect(cb).toHaveBeenCalledTimes(1);
});
