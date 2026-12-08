import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { sugerirGrupos, sugerirPlano } from '@/lib/plano';
import { faixaDaIdade, IDADE_PADRAO, USO_PADRAO } from '@/lib/projecao';
import type { Combinado, Filho, Foco, Grupo, HojeFilho, Pedido, Plataforma, RegraGrupo } from '@/lib/types';
import type { Convite } from '@/services/family';

type Rascunho = {
  nome: string;
  idade: number;
  plataforma: Plataforma;
  /** Objetivos na ordem em que foram tocados. */
  focos: Foco[];
  /** Palpite do responsável: minutos por dia no celular hoje. */
  usoMin: number;
};
export type PlanoEscolhido = 'anual' | 'mensal';

type Estado = {
  rascunho: Rascunho;
  filhos: Filho[];
  pedidos: Pedido[];
  assinante: boolean;
  planoEscolhido: PlanoEscolhido;
  conta: { provedor: 'apple' | 'google' | 'email' } | null;
  avisos: boolean;
  onboardingConcluido: boolean;
  convite: Convite | null;
  /** Efêmero: o filho que acabou de entrar, para a comemoração. */
  recemPareado: string | null;
};

type Acoes = {
  setRascunho: (p: Partial<Rascunho>) => void;
  /** Cria (ou recria) o primeiro filho a partir do rascunho, com o plano sugerido. */
  montarPlano: () => string;
  atualizarCombinado: (filhoId: string, id: Combinado['id'], patch: Partial<Combinado>) => void;
  setPodePedirTempo: (filhoId: string, v: boolean) => void;
  /** Marca ou desmarca um objetivo (escolha múltipla, mantém a ordem dos toques). */
  alternarFoco: (f: Foco) => void;
  atualizarGrupo: (filhoId: string, g: Grupo, patch: Partial<RegraGrupo>) => void;
  escolherPlano: (p: PlanoEscolhido) => void;
  assinar: () => void;
  entrar: (provedor: 'apple' | 'google' | 'email') => void;
  ativarAvisos: () => void;
  setConvite: (c: Convite | null) => void;
  marcarPareado: (filhoId: string, quando: string) => void;
  limparRecemPareado: () => void;
  concluirOnboarding: () => void;
  adicionarPedido: (p: Omit<Pedido, 'id' | 'criadoEm' | 'status'>) => void;
  responderPedido: (id: string, status: Pedido['status']) => void;
  /** O filho passou a existir no servidor com estes combinados. */
  vincularRemoto: (filhoId: string, serverId: string, regrasEnviadas: string) => void;
  marcarRegrasEnviadas: (filhoId: string, regras: string) => void;
  /** O que a sincronização trouxe: pareamento e dia de cada filho, e a lista de pedidos do servidor. */
  aplicarRemoto: (r: {
    filhos: Record<string, { pareadoEm?: string; hoje?: HojeFilho }>;
    /** Ids do servidor que sumiram de lá (apagados em outro aparelho). */
    removidos: string[];
    pedidos: Pedido[];
  }) => void;
  resetar: () => void;
};

const INICIAL: Estado = {
  rascunho: { nome: '', idade: IDADE_PADRAO, plataforma: 'ios', focos: [], usoMin: USO_PADRAO },
  filhos: [],
  pedidos: [],
  assinante: false,
  planoEscolhido: 'anual',
  conta: null,
  avisos: false,
  onboardingConcluido: false,
  convite: null,
  recemPareado: null,
};

const novoId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export const useFamilyStore = create<Estado & Acoes>()(
  persist(
    (set, get) => ({
      ...INICIAL,
      setRascunho: (p) => set((s) => ({ rascunho: { ...s.rascunho, ...p } })),
      montarPlano: () => {
        const { rascunho, filhos } = get();
        const id = filhos[0]?.id ?? novoId();
        const faixa = faixaDaIdade(rascunho.idade);
        const filho: Filho = {
          id,
          nome: rascunho.nome.trim(),
          idade: rascunho.idade,
          faixa,
          plataforma: rascunho.plataforma,
          combinados: sugerirPlano(faixa, rascunho.focos),
          grupos: sugerirGrupos(faixa, rascunho.idade, rascunho.focos),
          podePedirTempo: true,
        };
        set({ filhos: [filho, ...filhos.slice(1)] });
        return id;
      },
      atualizarCombinado: (filhoId, id, patch) =>
        set((s) => ({
          filhos: s.filhos.map((f) =>
            f.id !== filhoId ? f : { ...f, combinados: f.combinados.map((c) => (c.id === id ? { ...c, ...patch } : c)) },
          ),
        })),
      setPodePedirTempo: (filhoId, v) =>
        set((s) => ({ filhos: s.filhos.map((f) => (f.id === filhoId ? { ...f, podePedirTempo: v } : f)) })),
      alternarFoco: (f) =>
        set((s) => {
          const atual = s.rascunho.focos;
          const focos = atual.includes(f) ? atual.filter((x) => x !== f) : [...atual, f];
          return { rascunho: { ...s.rascunho, focos } };
        }),
      atualizarGrupo: (filhoId, g, patch) =>
        set((s) => ({
          filhos: s.filhos.map((f) => (f.id === filhoId ? { ...f, grupos: { ...f.grupos, [g]: { ...f.grupos[g], ...patch } } } : f)),
        })),
      escolherPlano: (p) => set({ planoEscolhido: p }),
      assinar: () => set({ assinante: true }),
      entrar: (provedor) => set({ conta: { provedor } }),
      ativarAvisos: () => set({ avisos: true }),
      setConvite: (c) => set({ convite: c }),
      marcarPareado: (filhoId, quando) =>
        set((s) => ({
          filhos: s.filhos.map((f) => (f.id === filhoId ? { ...f, pareadoEm: quando } : f)),
          convite: null,
          recemPareado: filhoId,
        })),
      limparRecemPareado: () => set({ recemPareado: null }),
      concluirOnboarding: () => set({ onboardingConcluido: true }),
      adicionarPedido: (p) =>
        set((s) => ({
          pedidos: [{ ...p, id: novoId(), criadoEm: new Date().toISOString(), status: 'aberto' }, ...s.pedidos],
        })),
      responderPedido: (id, status) =>
        set((s) => ({ pedidos: s.pedidos.map((p) => (p.id === id ? { ...p, status } : p)) })),
      vincularRemoto: (filhoId, serverId, regrasEnviadas) =>
        set((s) => ({ filhos: s.filhos.map((f) => (f.id === filhoId ? { ...f, serverId, regrasEnviadas } : f)) })),
      marcarRegrasEnviadas: (filhoId, regras) =>
        set((s) => ({ filhos: s.filhos.map((f) => (f.id === filhoId ? { ...f, regrasEnviadas: regras } : f)) })),
      aplicarRemoto: ({ filhos, removidos, pedidos }) =>
        set((s) => ({
          filhos: s.filhos.map((f) => {
            if (!f.serverId) return f;
            // Sumiu do servidor: volta a ser só local, e o próximo convite recria.
            if (removidos.includes(f.serverId)) {
              return { ...f, serverId: undefined, regrasEnviadas: undefined, pareadoEm: undefined, hoje: undefined };
            }
            const r = filhos[f.serverId];
            return r ? { ...f, pareadoEm: r.pareadoEm, hoje: r.hoje } : f;
          }),
          pedidos,
        })),
      resetar: () => set(INICIAL),
    }),
    {
      name: 'mialera-familia',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ recemPareado: _r, ...resto }) => resto,
      // v1: o rascunho trocou a faixa pela idade exata e ganhou o palpite de uso.
      // v2: objetivo único virou lista (focos).
      // v3: objetivos novos; o limite de jogos e vídeos virou regras por grupo (redes, vídeos, jogos).
      // Protótipo: até a v3, o rascunho volta ao padrão (mantendo nome, idade, celular e
      // palpite) e cada filho é refeito a partir da idade, mantendo id e pareamento.
      // Os campos do servidor (serverId, regrasEnviadas, hoje) são opcionais: sem migração.
      version: 3,
      migrate: (salvo, versao) => {
        const e = salvo as Partial<Estado>;
        if (versao < 3 && e.rascunho) {
          const r = e.rascunho as Partial<Rascunho>;
          e.rascunho = {
            ...INICIAL.rascunho,
            nome: r.nome ?? '',
            idade: r.idade ?? IDADE_PADRAO,
            plataforma: r.plataforma ?? 'ios',
            usoMin: r.usoMin ?? USO_PADRAO,
          };
        }
        if (versao < 3 && e.filhos) {
          e.filhos = e.filhos.map((f) => {
            const idade = f.idade ?? IDADE_PADRAO;
            const faixa = faixaDaIdade(idade);
            return { ...f, idade, faixa, combinados: sugerirPlano(faixa, []), grupos: sugerirGrupos(faixa, idade, []) };
          });
        }
        return e as Estado & Acoes;
      },
    },
  ),
);
