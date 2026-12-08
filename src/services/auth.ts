import { DEV_TOKEN_URL } from '@/lib/config';

/** O token dura 12 h no ambiente local; relê bem antes disso. */
const CACHE_MS = 10 * 60_000;
let cache: { token: string; em: number } | null = null;

/**
 * JWT do responsável para o mialera-api. Hoje só existe a sessão do ambiente
 * local de desenvolvimento; a conta de verdade (Supabase, como no mialera-app)
 * entra aqui sem mexer em quem chama.
 */
export async function tokenDoResponsavel(): Promise<string | null> {
  if (!DEV_TOKEN_URL) return null;
  if (cache && Date.now() - cache.em < CACHE_MS) return cache.token;
  try {
    const res = await fetch(DEV_TOKEN_URL);
    if (!res.ok) return null;
    const token = (await res.text()).trim();
    if (!token) return null;
    cache = { token, em: Date.now() };
    return token;
  } catch {
    return null;
  }
}
