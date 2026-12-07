/**
 * Enquanto não existe a API da família (pareamento, pedidos e sincronização),
 * o app roda sobre um serviço simulado. Com isto ligado, a aba Conta mostra o
 * "Modo de teste" para simular o celular do filho. Desligar quando a API real
 * entrar.
 */
export const MOCK_BACKEND = true;

/** Preço ainda não definido pelo produto: aparece assim em todas as telas. */
export const PRECO_ANUAL = 'R$ XX,XX';
export const PRECO_ANUAL_MES = 'R$ X,XX';
export const PRECO_MENSAL = 'R$ XX,XX';
export const DIAS_TESTE = 3;
