/**
 * Backend da família. Com `EXPO_PUBLIC_API_URL` e uma sessão do responsável, o
 * app fala com o mialera-api; sem isso roda sobre o serviço simulado, e a aba
 * Conta mostra o "Modo de teste" para simular o celular do filho.
 *
 * A conta de verdade (Supabase) ainda não existe neste app. Até lá, a sessão só
 * vem do ambiente local (`mialera-api/scripts/dev-familia.mjs`), e só em build
 * de desenvolvimento: `EXPO_PUBLIC_FAMILY_DEV_TOKEN_URL` aponta para o token
 * falso que ele serve.
 */
export const API_URL = process.env.EXPO_PUBLIC_API_URL?.trim() || null;
export const DEV_TOKEN_URL = __DEV__ ? process.env.EXPO_PUBLIC_FAMILY_DEV_TOKEN_URL?.trim() || null : null;
export const MOCK_BACKEND = !(API_URL && DEV_TOKEN_URL);

/** Preço ainda não definido pelo produto: aparece assim em todas as telas. */
export const PRECO_ANUAL = 'R$ XX,XX';
export const PRECO_ANUAL_MES = 'R$ X,XX';
export const PRECO_MENSAL = 'R$ XX,XX';
export const DIAS_TESTE = 3;
