import i18n from '@/i18n';

import { resumoGrupo } from '../grupos';

const t = i18n.t.bind(i18n);

it('resume cada estado do grupo', () => {
  expect(resumoGrupo({ estado: 'limite', minutos: 60, minutosFds: 120, pausa: true }, t)).toBe('1h por dia, 2h no fim de semana');
  expect(resumoGrupo({ estado: 'limite', minutos: 60, pausa: true }, t, '21:30')).toBe('1h por dia · bloqueado depois das 21:30');
  expect(resumoGrupo({ estado: 'bloqueado', minutos: 60, pausa: true }, t)).toBe('Bloqueado o dia todo');
  expect(resumoGrupo({ estado: 'liberado', minutos: 60, pausa: true }, t)).toBe('Liberado, dentro do limite do dia');
});
