/**
 * Sincronização com o mialera-api (só com o backend real; ver `MOCK_BACKEND`).
 *
 * - O filho passa a existir no servidor no primeiro convite (`garantirRemoto`).
 * - Combinado mudou: vai para o servidor pouco depois (`enviarRegras`), e o
 *   celular do filho pega na próxima sincronização dele.
 * - A cada 30 s com o app aberto, e ao voltar para ele, traz pareamento, o dia
 *   de cada filho e os pedidos (`sincronizar`).
 *
 * Nada aqui lança: sem rede, fica como está e tenta de novo depois.
 */
import { AppState } from 'react-native';

import { API_URL } from '@/lib/config';
import type { EstadoHoje, Filho, HojeFilho, Pedido } from '@/lib/types';
import { tokenDoResponsavel } from '@/services/auth';
import { createParentApi, type ParentApi, type RemoteChild, type RemoteRequest, type RulesBody } from '@/services/familyApi';
import { useFamilyStore } from '@/store/useFamilyStore';

/** O formato que o modo filho do mialera-app lê (`FAMILY_RULES_SCHEMA`). */
export const SCHEMA_REGRAS = 1;
const INTERVALO_MS = 30_000;
const ESPERA_REGRAS_MS = 1_200;

let api: ParentApi | null = null;

export function getParentApi(): ParentApi | null {
  if (!api && API_URL) api = createParentApi({ apiUrl: API_URL, token: tokenDoResponsavel });
  return api;
}

export function setParentApiForTesting(a: ParentApi | null): void {
  api = a;
}

export function regrasDe(f: Filho): RulesBody {
  return { schema: SCHEMA_REGRAS, rules: { combinados: f.combinados, grupos: f.grupos, podePedirTempo: f.podePedirTempo } };
}

const chave = (r: RulesBody) => JSON.stringify(r);
const estado = () => useFamilyStore.getState();

const criando = new Map<string, Promise<string | null>>();

/** O id do filho no servidor; cria lá na primeira vez. `null` sem rede ou sessão. */
export function garantirRemoto(filhoId: string): Promise<string | null> {
  const f = estado().filhos.find((x) => x.id === filhoId);
  if (!f) return Promise.resolve(null);
  if (f.serverId) return Promise.resolve(f.serverId);
  const a = getParentApi();
  if (!a) return Promise.resolve(null);
  const emCurso = criando.get(filhoId);
  if (emCurso) return emCurso;
  const p = (async () => {
    const regras = regrasDe(f);
    const r = await a.createChild({ name: f.nome, age: f.idade ?? null, rules: regras });
    if (!r.ok) return null;
    estado().vincularRemoto(filhoId, r.value.id, chave(regras));
    return r.value.id;
  })().finally(() => criando.delete(filhoId));
  criando.set(filhoId, p);
  return p;
}

const pendente = (f: Filho) => !!f.serverId && chave(regrasDe(f)) !== f.regrasEnviadas;

let enviando: Promise<void> | null = null;
let deNovo = false;

/** Manda os combinados que mudaram desde o último envio. Uma rodada por vez; o que chegar no meio vai na seguinte. */
export function enviarRegras(): Promise<void> {
  if (enviando) {
    deNovo = true;
    return enviando;
  }
  const a = getParentApi();
  if (!a) return Promise.resolve();
  enviando = (async () => {
    do {
      deNovo = false;
      for (const f of estado().filhos.filter(pendente)) {
        const regras = regrasDe(f);
        const r = await a.putRules(f.serverId!, regras);
        if (r.ok) estado().marcarRegrasEnviadas(f.id, chave(regras));
      }
    } while (deNovo);
  })().finally(() => {
    enviando = null;
  });
  return enviando;
}

const ESTADOS: readonly EstadoHoje[] = ['dormindo', 'escola', 'jantar', 'tempo_acabou', 'no_combinado'];

function hojeDe(c: RemoteChild): HojeFilho | undefined {
  const s = c.status;
  if (!s) return undefined;
  const e = s.status.estado;
  const usado = s.status.usadoMin;
  if (!ESTADOS.includes(e as EstadoHoje)) return undefined;
  return { dia: s.day, estado: e as EstadoHoje, usadoMin: typeof usado === 'number' && usado >= 0 ? Math.round(usado) : 0 };
}

const STATUS: Record<RemoteRequest['state'], Pedido['status']> = { pending: 'aberto', accepted: 'dado', declined: 'negado' };

function pedidoDe(r: RemoteRequest, filhoDe: Map<string, string>): Pedido | null {
  const filhoId = filhoDe.get(r.childId);
  if (!filhoId) return null;
  return {
    id: r.id,
    filhoId,
    minutos: r.state === 'accepted' && r.grantedMinutes ? r.grantedMinutes : r.minutes,
    ...(r.reason ? { motivo: r.reason } : null),
    criadoEm: r.createdAt,
    status: STATUS[r.state],
  };
}

let rodando: Promise<void> | null = null;

/** Uma rodada: manda o que mudou e traz pareamento, dia e pedidos. */
export function sincronizar(): Promise<void> {
  if (rodando) return rodando;
  const a = getParentApi();
  if (!a) return Promise.resolve();
  rodando = (async () => {
    await enviarRegras();
    const conhecidos = estado()
      .filhos.map((f) => f.serverId)
      .filter((x): x is string => !!x);
    const [cs, rs] = await Promise.all([a.children(), a.requests()]);
    if (!cs.ok) return;
    const vistos = new Set(cs.value.map((c) => c.id));
    const filhos = Object.fromEntries(cs.value.map((c) => [c.id, { pareadoEm: c.device?.pairedAt, hoje: hojeDe(c) }]));
    const filhoDe = new Map(
      estado()
        .filhos.filter((f) => f.serverId)
        .map((f) => [f.serverId!, f.id]),
    );
    const pedidos = rs.ok
      ? rs.value.map((r) => pedidoDe(r, filhoDe)).filter((p): p is Pedido => p !== null)
      : estado().pedidos;
    estado().aplicarRemoto({ filhos, removidos: conhecidos.filter((id) => !vistos.has(id)), pedidos });
  })().finally(() => {
    rodando = null;
  });
  return rodando;
}

/**
 * Responde um pedido: aparece respondido na hora e volta para "aberto" se o
 * servidor não aceitar. `true` quando ficou respondido.
 */
export async function responderPedido(id: string, status: 'dado' | 'negado'): Promise<boolean> {
  estado().responderPedido(id, status);
  const a = getParentApi();
  if (!a) return true;
  const r = await a.answer(id, status === 'dado');
  if (r.ok) return true;
  if (r.reason === 'already_answered' || r.reason === 'not_found') {
    // Já respondido em outro aparelho, ou o filho foi apagado: vale o que está no servidor.
    await sincronizar();
    return true;
  }
  estado().responderPedido(id, 'aberto');
  return false;
}

/** Só para o modo de teste: apaga no servidor os filhos deste aparelho. */
export async function apagarFilhosRemotos(): Promise<void> {
  const a = getParentApi();
  if (!a) return;
  for (const f of estado().filhos) if (f.serverId) await a.deleteChild(f.serverId);
}

/** Liga a sincronização enquanto o app está montado. Devolve o desligamento. */
export function iniciarSync(): () => void {
  if (!getParentApi()) return () => {};
  let timer: ReturnType<typeof setTimeout> | undefined;
  const desinscrever = useFamilyStore.subscribe((s, antes) => {
    if (s.filhos === antes.filhos || !s.filhos.some(pendente)) return;
    clearTimeout(timer);
    timer = setTimeout(() => void enviarRegras(), ESPERA_REGRAS_MS);
  });
  const intervalo = setInterval(() => {
    if (AppState.currentState === 'active') void sincronizar();
  }, INTERVALO_MS);
  const app = AppState.addEventListener('change', (st) => {
    if (st === 'active') void sincronizar();
  });
  void sincronizar();
  return () => {
    clearTimeout(timer);
    clearInterval(intervalo);
    desinscrever();
    app.remove();
  };
}
