/**
 * Cliente das rotas `/v1/family/*` do `mialera-api`: o lado do responsável.
 * Autentica com o JWT da conta (quem fornece é o `token`), e nunca lança:
 * rede fora vira `failed`, sessão inválida vira `auth`.
 */

export type RemoteRules = { schema: number; rules: unknown; rev: number; updatedAt: string };
export type RemoteDevice = { platform: 'ios' | 'android'; pairedAt: string; seenAt: string };
export type RemoteStatus = { day: string; status: Record<string, unknown>; updatedAt: string };

export type RemoteChild = {
  id: string;
  name: string;
  age: number | null;
  rules: RemoteRules;
  device: RemoteDevice | null;
  status: RemoteStatus | null;
  pendingRequests: number;
};

export type RemoteRequestState = 'pending' | 'accepted' | 'declined';
export type RemoteRequest = {
  id: string;
  childId: string;
  minutes: number;
  reason: string | null;
  state: RemoteRequestState;
  grantedMinutes: number | null;
  createdAt: string;
  answeredAt: string | null;
};

export type RemoteInvite = { code: string; expiresAt: string };

export type ApiFailure = 'auth' | 'failed' | 'not_found' | 'limit' | 'already_answered';
export type ApiResult<T> = { ok: true; value: T } | { ok: false; reason: ApiFailure };

export type RulesBody = { schema: number; rules: Record<string, unknown> };

export interface ParentApi {
  children(): Promise<ApiResult<RemoteChild[]>>;
  createChild(input: { name: string; age: number | null; rules: RulesBody }): Promise<ApiResult<RemoteChild>>;
  putRules(childId: string, rules: RulesBody): Promise<ApiResult<RemoteRules>>;
  invite(childId: string): Promise<ApiResult<RemoteInvite>>;
  deleteChild(childId: string): Promise<ApiResult<true>>;
  requests(): Promise<ApiResult<RemoteRequest[]>>;
  answer(requestId: string, accept: boolean, minutes?: number): Promise<ApiResult<RemoteRequest>>;
}

const TIMEOUT_MS = 15_000;

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

const str = (v: unknown) => (typeof v === 'string' ? v : null);

function parseRules(v: unknown): RemoteRules | null {
  if (!isRecord(v) || typeof v.schema !== 'number' || typeof v.rev !== 'number') return null;
  return { schema: v.schema, rules: v.rules, rev: v.rev, updatedAt: String(v.updatedAt ?? '') };
}

function parseChild(v: unknown): RemoteChild | null {
  if (!isRecord(v) || typeof v.id !== 'string' || typeof v.name !== 'string') return null;
  const rules = parseRules(v.rules);
  if (!rules) return null;
  const d = v.device;
  const device: RemoteDevice | null =
    isRecord(d) && (d.platform === 'ios' || d.platform === 'android') && typeof d.pairedAt === 'string'
      ? { platform: d.platform, pairedAt: d.pairedAt, seenAt: str(d.seenAt) ?? d.pairedAt }
      : null;
  const s = v.status;
  const status =
    isRecord(s) && typeof s.day === 'string' && isRecord(s.status) ? { day: s.day, status: s.status, updatedAt: String(s.updatedAt ?? '') } : null;
  return {
    id: v.id,
    name: v.name,
    age: typeof v.age === 'number' ? v.age : null,
    rules,
    device,
    status,
    pendingRequests: typeof v.pendingRequests === 'number' ? v.pendingRequests : 0,
  };
}

function parseRequest(v: unknown): RemoteRequest | null {
  if (!isRecord(v) || typeof v.id !== 'string' || typeof v.childId !== 'string' || typeof v.minutes !== 'number') return null;
  if (v.state !== 'pending' && v.state !== 'accepted' && v.state !== 'declined') return null;
  return {
    id: v.id,
    childId: v.childId,
    minutes: v.minutes,
    reason: str(v.reason),
    state: v.state,
    grantedMinutes: typeof v.grantedMinutes === 'number' ? v.grantedMinutes : null,
    createdAt: String(v.createdAt ?? ''),
    answeredAt: str(v.answeredAt),
  };
}

function parseInvite(v: unknown): RemoteInvite | null {
  return isRecord(v) && typeof v.code === 'string' && typeof v.expiresAt === 'string' ? { code: v.code, expiresAt: v.expiresAt } : null;
}

const fail = (reason: ApiFailure) => ({ ok: false, reason }) as const;

export function createParentApi(opts: {
  apiUrl: string;
  token: () => Promise<string | null>;
  fetchImpl?: typeof fetch;
}): ParentApi {
  const base = opts.apiUrl.replace(/\/+$/, '');
  const doFetch = opts.fetchImpl ?? fetch;

  /** `'auth'`: sem sessão. `null`: sem rede. */
  async function call(method: 'GET' | 'POST' | 'PUT' | 'DELETE', path: string, body?: unknown): Promise<Response | 'auth' | null> {
    const token = await opts.token().catch(() => null);
    if (!token) return 'auth';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      return await doFetch(`${base}${path}`, {
        method,
        headers: { authorization: `Bearer ${token}`, ...(body === undefined ? {} : { 'content-type': 'application/json' }) },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      });
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  /** Faz a chamada e lê o corpo com `read`; 204 lê um objeto vazio. */
  async function run<T>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    path: string,
    body: unknown,
    read: (data: Record<string, unknown>) => T | null,
  ): Promise<ApiResult<T>> {
    const res = await call(method, path, body);
    if (res === 'auth') return fail('auth');
    if (!res) return fail('failed');
    if (res.status === 401) return fail('auth');
    if (res.status === 404) return fail('not_found');
    if (res.status === 409) {
      const code = await res
        .json()
        .then((d: unknown) => (isRecord(d) ? d.error : null))
        .catch(() => null);
      return fail(code === 'already_answered' ? 'already_answered' : 'limit');
    }
    if (!res.ok) return fail('failed');
    let data: unknown = {};
    if (res.status !== 204) {
      try {
        data = await res.json();
      } catch {
        return fail('failed');
      }
    }
    const value = isRecord(data) ? read(data) : null;
    return value === null ? fail('failed') : { ok: true, value };
  }

  const list = <T,>(raw: unknown, parse: (v: unknown) => T | null): T[] | null =>
    Array.isArray(raw) ? raw.map(parse).filter((x): x is T => x !== null) : null;

  return {
    children: () => run('GET', '/v1/family', undefined, (d) => list(d.children, parseChild)),
    createChild: (input) => run('POST', '/v1/family/children', input, (d) => parseChild(d.child)),
    putRules: (id, rules) => run('PUT', `/v1/family/children/${encodeURIComponent(id)}/rules`, rules, (d) => parseRules(d.rules)),
    invite: (id) => run('POST', `/v1/family/children/${encodeURIComponent(id)}/invite`, undefined, (d) => parseInvite(d.invite)),
    deleteChild: (id) => run('DELETE', `/v1/family/children/${encodeURIComponent(id)}`, undefined, () => true as const),
    requests: () => run('GET', '/v1/family/requests', undefined, (d) => list(d.requests, parseRequest)),
    answer: (id, accept, minutes) =>
      run('POST', `/v1/family/requests/${encodeURIComponent(id)}/answer`, { accept, ...(minutes ? { minutes } : null) }, (d) =>
        parseRequest(d.request),
      ),
  };
}
