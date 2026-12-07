import { gerarCodigo, VALIDADE_CODIGO_MIN } from '@/lib/codigo';

export type Convite = { codigo: string; expiraEm: string; filhoId: string };

/**
 * Fronteira com o backend da família. As telas e a store só conhecem esta
 * interface; hoje quem responde é a simulação abaixo, e a implementação real
 * (mialera-api) entra no lugar sem mexer em tela.
 */
export interface FamilyService {
  criarConvite(filhoId: string): Promise<Convite>;
  /** Avisa quando o celular do filho usar o código. Devolve o cancelamento. */
  aoParear(codigo: string, cb: (pareadoEm: string) => void): () => void;
}

type Ouvinte = { codigo: string; cb: (pareadoEm: string) => void };

/** Simulação em memória. `simularPareamento` faz o papel do celular do filho. */
export class MockFamilyService implements FamilyService {
  private ouvintes: Ouvinte[] = [];

  async criarConvite(filhoId: string): Promise<Convite> {
    const expira = new Date(Date.now() + VALIDADE_CODIGO_MIN * 60_000);
    return { codigo: gerarCodigo(), expiraEm: expira.toISOString(), filhoId };
  }

  aoParear(codigo: string, cb: (pareadoEm: string) => void): () => void {
    const o = { codigo, cb };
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

const instancia = new MockFamilyService();

export function getFamilyService(): MockFamilyService {
  return instancia;
}
