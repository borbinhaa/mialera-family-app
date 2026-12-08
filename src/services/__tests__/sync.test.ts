jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

import type { ApiResult, ParentApi, RemoteChild, RemoteRequest } from '../familyApi';
import { ApiFamilyService } from '../family';
import { apagarFilhosRemotos, enviarRegras, garantirRemoto, regrasDe, responderPedido, setParentApiForTesting, sincronizar } from '../sync';
import { useFamilyStore } from '@/store/useFamilyStore';

const ok = <T,>(value: T): ApiResult<T> => ({ ok: true, value });

/** Servidor em memória, só o que a sincronização usa. */
function servidor() {
  const filhos: RemoteChild[] = [];
  const pedidos: RemoteRequest[] = [];
  const putRules = jest.fn(async (id: string, rules: { schema: number; rules: Record<string, unknown> }) => {
    const c = filhos.find((x) => x.id === id)!;
    c.rules = { ...rules, rev: c.rules.rev + 1, updatedAt: 'agora' };
    return ok(c.rules);
  });
  let n = 0;
  const api: ParentApi = {
    children: jest.fn(async () => ok(filhos.map((c) => ({ ...c })))),
    createChild: jest.fn(async ({ name, age, rules }) => {
      const c: RemoteChild = { id: `s${++n}`, name, age, rules: { ...rules, rev: 1, updatedAt: 'x' }, device: null, status: null, pendingRequests: 0 };
      filhos.push(c);
      return ok(c);
    }),
    putRules,
    invite: jest.fn(async () => ok({ code: 'ABC234', expiresAt: '2026-12-08T12:00:00Z' })),
    deleteChild: jest.fn(async (id: string) => {
      filhos.splice(filhos.findIndex((c) => c.id === id), 1);
      return ok(true as const);
    }),
    requests: jest.fn(async () => ok(pedidos.map((p) => ({ ...p })))),
    answer: jest.fn(async (id: string, accept: boolean) => {
      const p = pedidos.find((x) => x.id === id)!;
      if (p.state !== 'pending') return { ok: false, reason: 'already_answered' } as const;
      p.state = accept ? 'accepted' : 'declined';
      p.grantedMinutes = accept ? p.minutes : null;
      return ok(p);
    }),
  };
  return { api, filhos, pedidos };
}

let s: ReturnType<typeof servidor>;

function novoFilho(): string {
  const st = useFamilyStore.getState();
  st.setRascunho({ nome: 'Lucas', idade: 13 });
  return useFamilyStore.getState().montarPlano();
}

const filho = () => useFamilyStore.getState().filhos[0]!;

beforeEach(() => {
  useFamilyStore.getState().resetar();
  s = servidor();
  setParentApiForTesting(s.api);
});

afterAll(() => setParentApiForTesting(null));

it('cria o filho no servidor uma vez só, com os combinados no formato do modo filho', async () => {
  const id = novoFilho();
  const [a, b] = await Promise.all([garantirRemoto(id), garantirRemoto(id)]);
  expect(a).toBe('s1');
  expect(b).toBe('s1');
  expect(s.api.createChild).toHaveBeenCalledTimes(1);
  expect(filho().serverId).toBe('s1');
  const enviado = (s.api.createChild as jest.Mock).mock.calls[0][0];
  expect(enviado.rules).toEqual(regrasDe(filho()));
  expect(enviado.rules.schema).toBe(1);
  expect(Object.keys(enviado.rules.rules)).toEqual(['combinados', 'grupos', 'podePedirTempo']);
});

it('só manda os combinados que mudaram desde o último envio', async () => {
  const id = novoFilho();
  await garantirRemoto(id);
  await enviarRegras();
  expect(s.api.putRules).not.toHaveBeenCalled();

  useFamilyStore.getState().atualizarGrupo(id, 'redes', { estado: 'bloqueado' });
  await enviarRegras();
  expect(s.api.putRules).toHaveBeenCalledTimes(1);
  expect(s.filhos[0]!.rules.rev).toBe(2);
  await enviarRegras();
  expect(s.api.putRules).toHaveBeenCalledTimes(1);
});

it('sem rede o envio fica pendente e vai na próxima rodada', async () => {
  const id = novoFilho();
  await garantirRemoto(id);
  useFamilyStore.getState().setPodePedirTempo(id, false);
  s.api.putRules = jest.fn(async () => ({ ok: false, reason: 'failed' }) as const);
  await enviarRegras();
  expect(filho().regrasEnviadas).not.toBe(JSON.stringify(regrasDe(filho())));
});

it('traz pareamento, o dia e os pedidos do servidor', async () => {
  const id = novoFilho();
  await garantirRemoto(id);
  s.filhos[0]!.device = { platform: 'android', pairedAt: '2026-12-08T10:00:00Z', seenAt: 'x' };
  s.filhos[0]!.status = { day: '2026-12-08', status: { estado: 'tempo_acabou', usadoMin: 121.6 }, updatedAt: 'x' };
  s.pedidos.push({ id: 'r1', childId: 's1', minutes: 30, reason: 'Trabalho', state: 'pending', grantedMinutes: null, createdAt: 'c', answeredAt: null });
  s.pedidos.push({ id: 'r2', childId: 'outro', minutes: 15, reason: null, state: 'pending', grantedMinutes: null, createdAt: 'c', answeredAt: null });

  await sincronizar();
  expect(filho().pareadoEm).toBe('2026-12-08T10:00:00Z');
  expect(filho().hoje).toEqual({ dia: '2026-12-08', estado: 'tempo_acabou', usadoMin: 122 });
  expect(useFamilyStore.getState().pedidos).toEqual([
    { id: 'r1', filhoId: id, minutos: 30, motivo: 'Trabalho', criadoEm: 'c', status: 'aberto' },
  ]);
});

it('filho apagado no servidor volta a ser só local', async () => {
  const id = novoFilho();
  await garantirRemoto(id);
  s.filhos.length = 0;
  await sincronizar();
  expect(filho().serverId).toBeUndefined();
  expect(filho().pareadoEm).toBeUndefined();
});

it('responder: aparece na hora; se o servidor recusar, volta a aberto', async () => {
  const id = novoFilho();
  await garantirRemoto(id);
  s.pedidos.push({ id: 'r1', childId: 's1', minutes: 30, reason: null, state: 'pending', grantedMinutes: null, createdAt: 'c', answeredAt: null });
  await sincronizar();

  expect(await responderPedido('r1', 'dado')).toBe(true);
  expect(useFamilyStore.getState().pedidos[0]!.status).toBe('dado');
  expect(s.pedidos[0]!.state).toBe('accepted');

  s.pedidos.push({ id: 'r2', childId: 's1', minutes: 15, reason: null, state: 'pending', grantedMinutes: null, createdAt: 'd', answeredAt: null });
  await sincronizar();
  s.api.answer = jest.fn(async () => ({ ok: false, reason: 'failed' }) as const);
  expect(await responderPedido('r2', 'negado')).toBe(false);
  expect(useFamilyStore.getState().pedidos.find((p) => p.id === 'r2')!.status).toBe('aberto');
});

it('já respondido em outro aparelho: vale o servidor', async () => {
  const id = novoFilho();
  await garantirRemoto(id);
  s.pedidos.push({ id: 'r1', childId: 's1', minutes: 30, reason: null, state: 'declined', grantedMinutes: null, createdAt: 'c', answeredAt: 'x' });
  useFamilyStore.getState().aplicarRemoto({ filhos: {}, removidos: [], pedidos: [{ id: 'r1', filhoId: id, minutos: 30, criadoEm: 'c', status: 'aberto' }] });
  expect(await responderPedido('r1', 'dado')).toBe(true);
  expect(useFamilyStore.getState().pedidos[0]!.status).toBe('negado');
});

it('convite cria o filho e espera um celular novo parear', async () => {
  jest.useFakeTimers();
  try {
    const id = novoFilho();
    const svc = new ApiFamilyService(1000);
    const convite = await svc.criarConvite(id);
    expect(convite).toEqual({ codigo: 'ABC234', expiraEm: '2026-12-08T12:00:00Z', filhoId: id });

    const cb = jest.fn();
    const parar = svc.aoParear(convite, cb);
    await jest.advanceTimersByTimeAsync(1000);
    expect(cb).not.toHaveBeenCalled();
    s.filhos[0]!.device = { platform: 'ios', pairedAt: '2026-12-08T10:05:00Z', seenAt: 'x' };
    await jest.advanceTimersByTimeAsync(1000);
    expect(cb).toHaveBeenCalledWith('2026-12-08T10:05:00Z');
    await jest.advanceTimersByTimeAsync(5000);
    expect(cb).toHaveBeenCalledTimes(1);
    parar();
  } finally {
    jest.useRealTimers();
  }
});

it('sem servidor o convite rejeita, para a tela oferecer tentar de novo', async () => {
  const id = novoFilho();
  s.api.createChild = jest.fn(async () => ({ ok: false, reason: 'failed' }) as const);
  await expect(new ApiFamilyService().criarConvite(id)).rejects.toThrow();
});

it('recomeçar no modo de teste apaga os filhos no servidor', async () => {
  const id = novoFilho();
  await garantirRemoto(id);
  await apagarFilhosRemotos();
  expect(s.filhos).toHaveLength(0);
});
