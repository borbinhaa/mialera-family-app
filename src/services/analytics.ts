import type { Foco } from '@/lib/types';

/**
 * Eventos de produto. Por enquanto só existe o tipo e um envio vazio: o PostHog
 * (o mesmo projeto do mialera-app) entra aqui, sem mexer nas telas. Nenhum
 * evento leva nome, idade exata ou outro dado pessoal do filho.
 */
export type Eventos = {
  onboarding_objetivos: { objetivos: Foco[]; total: number };
  onboarding_grupos_alterados: { grupo: string; estado: string };
};

export interface Analytics {
  track<E extends keyof Eventos>(evento: E, props: Eventos[E]): void;
}

const enviados: { evento: string; props: unknown }[] = [];

/** Guarda em memória (útil em teste) e mostra no console em desenvolvimento. */
export const analytics: Analytics & { enviados: typeof enviados } = {
  enviados,
  track(evento, props) {
    enviados.push({ evento, props });
    if (__DEV__) console.log('[analytics]', evento, props);
  },
};
