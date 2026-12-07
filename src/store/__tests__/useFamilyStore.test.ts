jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

import { useFamilyStore } from '../useFamilyStore';

beforeEach(() => useFamilyStore.getState().resetar());

it('monta o plano do rascunho com o foco em primeiro', () => {
  const s = useFamilyStore.getState();
  s.setRascunho({ nome: ' Lucas ', idade: 11 });
  s.alternarFoco('dormir');
  const id = useFamilyStore.getState().montarPlano();
  const f = useFamilyStore.getState().filhos[0];
  expect(f.id).toBe(id);
  expect(f.nome).toBe('Lucas');
  expect(f.combinados[0].id).toBe('dormir');
  expect(f.idade).toBe(11);
  expect(f.faixa).toBe('10a12');
});

it('a idade escolhe os combinados sugeridos', () => {
  const s = useFamilyStore.getState();
  s.setRascunho({ nome: 'Ana', idade: 8 });
  s.montarPlano();
  const f = useFamilyStore.getState().filhos[0];
  expect(f.faixa).toBe('ate9');
  expect(f.combinados.find((c) => c.id === 'porDia')?.minutos).toBe(60);
});

it('refazer o plano não duplica o filho', () => {
  const s = useFamilyStore.getState();
  s.setRascunho({ nome: 'Lucas' });
  s.montarPlano();
  s.montarPlano();
  expect(useFamilyStore.getState().filhos).toHaveLength(1);
});

it('pareamento limpa o convite e marca o recém-pareado', () => {
  const s = useFamilyStore.getState();
  s.setRascunho({ nome: 'Lucas' });
  const id = s.montarPlano();
  s.setConvite({ codigo: 'ABCDEF', expiraEm: new Date(Date.now() + 60000).toISOString(), filhoId: id });
  s.marcarPareado(id, '2026-12-06T16:12:00.000Z');
  const e = useFamilyStore.getState();
  expect(e.convite).toBeNull();
  expect(e.recemPareado).toBe(id);
  expect(e.filhos[0].pareadoEm).toBe('2026-12-06T16:12:00.000Z');
});

it('responde pedidos', () => {
  const s = useFamilyStore.getState();
  s.setRascunho({ nome: 'Lucas' });
  const id = s.montarPlano();
  s.adicionarPedido({ filhoId: id, minutos: 15, app: 'YouTube' });
  const p = useFamilyStore.getState().pedidos[0];
  expect(p.status).toBe('aberto');
  s.responderPedido(p.id, 'dado');
  expect(useFamilyStore.getState().pedidos[0].status).toBe('dado');
});

it('ajustar um combinado só mexe nele', () => {
  const s = useFamilyStore.getState();
  s.setRascunho({ nome: 'Lucas' });
  s.alternarFoco('dormir');
  const id = s.montarPlano();
  s.atualizarCombinado(id, 'porDia', { minutos: 75 });
  const cs = useFamilyStore.getState().filhos[0].combinados;
  expect(cs.find((c) => c.id === 'porDia')?.minutos).toBe(75);
  expect(cs.find((c) => c.id === 'dormir')).toMatchObject({ inicio: '21:30', ligado: true });
});

it('objetivos seguem a ordem dos toques e desmarcam', () => {
  const s = useFamilyStore.getState();
  s.alternarFoco('escola');
  s.alternarFoco('dormir');
  s.alternarFoco('familia');
  s.alternarFoco('dormir');
  expect(useFamilyStore.getState().rascunho.focos).toEqual(['escola', 'familia']);
});

it('os grupos saem dos objetivos e da idade, e são editáveis', () => {
  const s = useFamilyStore.getState();
  s.setRascunho({ nome: 'Lucas', idade: 11 });
  s.alternarFoco('jogos');
  const id = s.montarPlano();
  const g = useFamilyStore.getState().filhos[0].grupos;
  expect(g.jogos.estado).toBe('limite');
  expect(g.redes.estado).toBe('bloqueado');
  s.atualizarGrupo(id, 'jogos', { minutos: 45 });
  expect(useFamilyStore.getState().filhos[0].grupos.jogos).toMatchObject({ estado: 'limite', minutos: 45, minutosFds: 120 });
});
