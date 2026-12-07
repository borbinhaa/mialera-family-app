import { combinadoDoFoco, combinadosLigados, regrasAtivas, sugerirGrupos, sugerirPlano } from '../plano';

describe('sugerirPlano', () => {
  it('o limite por dia vale sempre; o resto liga pelos objetivos', () => {
    const p = sugerirPlano('10a12', ['dormir']);
    expect(p.map((c) => [c.id, c.ligado])).toEqual([
      ['dormir', true],
      ['porDia', true],
      ['escola', false],
      ['jantar', false],
    ]);
    expect(combinadosLigados(p)).toBe(2);
  });

  it('segue a ordem em que os objetivos foram tocados', () => {
    expect(sugerirPlano('10a12', ['familia', 'escola', 'dormir']).map((c) => c.id)).toEqual(['jantar', 'escola', 'dormir', 'porDia']);
  });

  it('tempo e brigas puxam o limite por dia, sem duplicar', () => {
    expect(['tempo', 'brigas'].map((f) => combinadoDoFoco(f as never))).toEqual(['porDia', 'porDia']);
    expect(sugerirPlano('10a12', ['brigas', 'tempo'])[0].id).toBe('porDia');
  });

  it('o limite por dia segue a idade', () => {
    const porDia = (f: Parameters<typeof sugerirPlano>[0]) => sugerirPlano(f, []).find((c) => c.id === 'porDia')!.minutos!;
    expect(porDia('ate9')).toBeLessThan(porDia('16mais'));
    expect(porDia('10a12')).toBe(120);
  });
});

describe('sugerirGrupos', () => {
  it('objetivos põem os grupos em limite; o resto começa liberado', () => {
    const g = sugerirGrupos('13a15', 14, ['jogos']);
    expect(g.jogos).toMatchObject({ estado: 'limite', minutos: 90, minutosFds: 150, pausa: true });
    expect(g.videos.estado).toBe('liberado');
    expect(g.redes.estado).toBe('liberado');
  });

  it('vídeos e redes andam juntos', () => {
    const g = sugerirGrupos('13a15', 14, ['videosRedes']);
    expect([g.videos.estado, g.redes.estado]).toEqual(['limite', 'limite']);
  });

  it('abaixo de 13 anos, redes começam bloqueadas', () => {
    expect(sugerirGrupos('10a12', 12, ['videosRedes']).redes.estado).toBe('bloqueado');
    expect(sugerirGrupos('13a15', 13, []).redes.estado).toBe('liberado');
  });

  it('conta combinados ligados e grupos com regra', () => {
    const p = sugerirPlano('10a12', ['dormir']);
    expect(regrasAtivas(p, sugerirGrupos('10a12', 11, ['jogos']))).toBe(4);
  });
});
