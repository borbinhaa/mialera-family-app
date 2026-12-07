import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { sugerirPlano } from '@/lib/plano';
import type { Combinado, FaixaIdade, Filho, Foco, Pedido, Plataforma } from '@/lib/types';
import type { Convite } from '@/services/family';

type Rascunho = { nome: string; faixa: FaixaIdade; plataforma: Plataforma; foco: Foco };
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
  escolherPlano: (p: PlanoEscolhido) => void;
  assinar: () => void;
  entrar: (provedor: 'apple' | 'google' | 'email') => void;
  ativarAvisos: () => void;
  setConvite: (c: Convite | null) => void;
  marcarPareado: (filhoId: string, quando: string) => void;
  limparRecemPareado: () => void;
  concluirOnboarding: () => void;
  adicionarPedido: (p: Omit<Pedido, 'id' | 'criadoEm' | 'status'>) => void;
  responderPedido: (id: string, status: 'dado' | 'negado') => void;
  resetar: () => void;
};

const INICIAL: Estado = {
  rascunho: { nome: '', faixa: '10a12', plataforma: 'ios', foco: 'videosJogos' },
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
        const filho: Filho = {
          id,
          nome: rascunho.nome.trim(),
          faixa: rascunho.faixa,
          plataforma: rascunho.plataforma,
          combinados: sugerirPlano(rascunho.faixa, rascunho.foco),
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
      resetar: () => set(INICIAL),
    }),
    {
      name: 'mialera-familia',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ recemPareado: _r, ...resto }) => resto,
    },
  ),
);
