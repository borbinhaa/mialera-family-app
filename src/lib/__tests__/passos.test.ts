import { progresso } from '../passos';

it('começa em 60% depois da compra', () => {
  expect(progresso({ assinante: true, pareado: false, avisos: false })).toEqual({ feitos: 3, total: 5, pct: 60 });
});

it('chega a 100% com tudo feito', () => {
  expect(progresso({ assinante: true, pareado: true, avisos: true }).pct).toBe(100);
});
