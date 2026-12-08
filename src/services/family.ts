import { gerarCodigo, VALIDADE_CODIGO_MIN } from '@/lib/codigo';
import { MOCK_BACKEND } from '@/lib/config';
import { garantirRemoto, getParentApi } from '@/services/sync';
import { useFamilyStore } from '@/store/useFamilyStore';

export type Convite = { codigo: string; expiraEm: string; filhoId: string };

/**
 * Fronteira com o backend da família. As telas só conhecem esta interface:
 * `ApiFamilyService` fala com o mialera-api, `MockFamilyService` simula.
 */
export interface FamilyService {
  /** Rejeita sem rede ou sem sessão; a tela oferece tentar de novo. */
  criarConvite(filhoId: string): Promise<Convite>;
  /** Avisa quando o celular do filho usar o código. Devolve o cancelamento. */
  aoParear(convite: Convite, cb: (pareadoEm: string) => void): () => void;
}

type Ouvinte = { codigo: string; cb: (pareadoEm: string) => void };

/** Simulação em memória. `simularPareamento` faz o papel do celular do filho. */
export class MockFamilyService implements FamilyService {
  private ouvintes: Ouvinte[] = [];

  async criarConvite(filhoId: string): Promise<Convite> {
    const expira = new Date(Date.now() + VALIDADE_CODIGO_MIN * 60_000);
    return { codigo: gerarCodigo(), expiraEm: expira.toISOString(), filhoId };
  }

  aoParear(convite: Convite, cb: (pareadoEm: string) => void): () => void {
    const o = { codigo: convite.codigo, cb };
    this.ouvintes.push(o);
    return () => {
      this.ouvintes = this.ouvintes.filter((x) => x !== o);
    };
  }

  simularPareamento(codigo: string): boolean {
    const alvo = this.ouvintes.filter((o) => o.codigo === codigo);
    const agora = new Date().toISOString();
    alvo.forEach((o) => o.cb(agora));
    return alvo.length > 0;
  }
}

/** Enquanto a tela de pareamento está aberta, pergunta ao servidor a cada poucos segundos. */
const ESPERA_PAREAR_MS = 3_000;

export class ApiFamilyService implements FamilyService {
  constructor(private readonly intervaloMs = ESPERA_PAREAR_MS) {}

  async criarConvite(filhoId: string): Promise<Convite> {
    const api = getParentApi();
    const serverId = await garantirRemoto(filhoId);
    if (!api || !serverId) throw new Error('sem_servidor');
    const r = await api.invite(serverId);
    if (!r.ok) throw new Error(r.reason);
    return { codigo: r.value.code, expiraEm: r.value.expiresAt, filhoId };
  }

  aoParear(convite: Convite, cb: (pareadoEm: string) => void): () => void {
    const api = getParentApi();
    const filho = useFamilyStore.getState().filhos.find((f) => f.id === convite.filhoId);
    if (!api || !filho?.serverId) return () => {};
    const serverId = filho.serverId;
    // Um celular novo troca o `pairedAt`; o que já estava ligado não conta.
    const antes = filho.pareadoEm;
    let ativo = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const olhar = async () => {
      const r = await api.children();
      if (!ativo) return;
      const pairedAt = r.ok ? r.value.find((c) => c.id === serverId)?.device?.pairedAt : undefined;
      if (pairedAt && pairedAt !== antes) {
        ativo = false;
        cb(pairedAt);
        return;
      }
      timer = setTimeout(() => void olhar(), this.intervaloMs);
    };
    timer = setTimeout(() => void olhar(), this.intervaloMs);
    return () => {
      ativo = false;
      clearTimeout(timer);
    };
  }
}

const mock = new MockFamilyService();
const real = new ApiFamilyService();

export function getFamilyService(): FamilyService {
  return MOCK_BACKEND ? mock : real;
}

/** O simulador, só quando o app roda sem backend (modo de teste). */
export function getMockFamilyService(): MockFamilyService | null {
  return MOCK_BACKEND ? mock : null;
}
