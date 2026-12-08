import { createParentApi } from '../familyApi';

const child = {
  id: 'c1',
  name: 'Lucas',
  age: 13,
  rules: { schema: 1, rules: {}, rev: 2, updatedAt: 'x' },
  device: { platform: 'android', pairedAt: '2026-12-08T10:00:00Z', seenAt: '2026-12-08T11:00:00Z' },
  status: { day: '2026-12-08', status: { estado: 'no_combinado', usadoMin: 40 }, updatedAt: 'y' },
  pendingRequests: 1,
};

function api(res: () => Response | Promise<Response>, token: string | null = 'jwt') {
  const calls: { url: string; init: RequestInit }[] = [];
  const fetchImpl = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return res();
  }) as unknown as typeof fetch;
  return { calls, api: createParentApi({ apiUrl: 'http://api/', token: async () => token, fetchImpl }) };
}

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

it('lê os filhos e manda o JWT', async () => {
  const { api: a, calls } = api(() => json(200, { children: [child, { id: 'ruim' }] }));
  const r = await a.children();
  expect(r).toEqual({ ok: true, value: [expect.objectContaining({ id: 'c1', device: expect.objectContaining({ platform: 'android' }) })] });
  expect(calls[0]!.url).toBe('http://api/v1/family');
  expect((calls[0]!.init.headers as Record<string, string>).authorization).toBe('Bearer jwt');
});

it('sem sessão não chama a rede; 401 também é auth', async () => {
  const sem = api(() => json(200, {}), null);
  expect(await sem.api.children()).toEqual({ ok: false, reason: 'auth' });
  expect(sem.calls).toHaveLength(0);
  expect(await api(() => json(401, { error: 'unauthorized' })).api.children()).toEqual({ ok: false, reason: 'auth' });
});

it('409 separa pedido já respondido de limite', async () => {
  expect(await api(() => json(409, { error: 'already_answered' })).api.answer('r1', true)).toEqual({ ok: false, reason: 'already_answered' });
  expect(await api(() => json(409, { error: 'limit_reached' })).api.createChild({ name: 'A', age: null, rules: { schema: 1, rules: {} } })).toEqual({
    ok: false,
    reason: 'limit',
  });
});

it('rede fora vira failed; 204 do apagar é ok', async () => {
  expect(await api(() => Promise.reject(new Error('off'))).api.requests()).toEqual({ ok: false, reason: 'failed' });
  expect(await api(() => new Response(null, { status: 204 })).api.deleteChild('c1')).toEqual({ ok: true, value: true });
});

it('responder manda aceite e minutos só quando há', async () => {
  const req = { id: 'r1', childId: 'c1', minutes: 15, reason: null, state: 'accepted', grantedMinutes: 15, createdAt: 'a', answeredAt: 'b' };
  const { api: a, calls } = api(() => json(200, { request: req }));
  expect((await a.answer('r1', true)).ok).toBe(true);
  expect(JSON.parse(String(calls[0]!.init.body))).toEqual({ accept: true });
});
