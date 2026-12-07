import { combinadoPrincipal, combinadosLigados, sugerirPlano } from '../plano';

describe('sugerirPlano', () => {
  it('põe o combinado do foco em primeiro e liga tudo', () => {
    const p = sugerirPlano('10a12', 'dormir');
    expect(p[0].id).toBe('dormir');
    expect(p).toHaveLength(4);
    expect(combinadosLigados(p)).toBe(4);
  });

  it('usa os limites da faixa de idade', () => {
    const p = sugerirPlano('10a12', 'videosJogos');
    expect(p[0]).toMatchObject({ id: 'videosJogos', minutos: 60, pausa: true });
    expect(p.find((c) => c.id === 'porDia')?.minutos).toBe(120);
  });

  it('crianças menores têm limites menores', () => {
    const menor = sugerirPlano('ate9', 'videosJogos')[0].minutos!;
    const maior = sugerirPlano('16mais', 'videosJogos')[0].minutos!;
    expect(menor).toBeLessThan(maior);
  });

  it('brigas vira o limite por dia', () => {
    expect(combinadoPrincipal('brigas')).toBe('porDia');
  });
});
