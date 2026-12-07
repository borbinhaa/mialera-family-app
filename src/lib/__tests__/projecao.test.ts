import { ajustarIdade, ajustarUso, anosDevolvidos, anosEMeses, faixaDaIdade, projecaoAte18 } from '../projecao';

it('projeta até os 18 em dias de 24 horas', () => {
  // 4h por dia dos 11 aos 18: 240 × 7 / 1440 = 1,1667 ano.
  const p = projecaoAte18(240, 11);
  expect(p.anosRestantes).toBe(7);
  expect(p.anosNoCelular).toBeCloseTo(1.1667, 3);
  expect(p.diasPorAno).toBe(61);
  expect(p.horasPorSemana).toBe(28);
});

it('aos 18 ou mais não sobra tempo para projetar', () => {
  expect(projecaoAte18(240, 18).anosNoCelular).toBe(0);
});

it('o limite devolve a diferença, nunca negativo', () => {
  // 4h contra 2h por dia, dos 11 aos 18: 120 × 7 / 1440.
  expect(anosDevolvidos(240, 120, 11)).toBeCloseTo(0.5833, 3);
  expect(anosDevolvidos(60, 120, 11)).toBe(0);
});

it('arredonda ao mês', () => {
  expect(anosEMeses(1.1667)).toEqual({ anos: 1, meses: 2 });
  expect(anosEMeses(0.04)).toEqual({ anos: 0, meses: 0 });
  expect(anosEMeses(2.99)).toEqual({ anos: 3, meses: 0 });
});

it('idade vira faixa nos limites certos', () => {
  expect([4, 9, 10, 12, 13, 15, 16, 17].map(faixaDaIdade)).toEqual(['ate9', 'ate9', '10a12', '10a12', '13a15', '13a15', '16mais', '16mais']);
});

it('idade e uso ficam dentro dos limites', () => {
  expect(ajustarIdade(17, 1)).toBe(17);
  expect(ajustarIdade(4, -1)).toBe(4);
  expect(ajustarUso(30, -30)).toBe(30);
  expect(ajustarUso(720, 30)).toBe(720);
  expect(ajustarUso(240, 30)).toBe(270);
});
