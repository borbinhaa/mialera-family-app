/** Faixas de idade do onboarding. A sugestão de combinados sai daqui. */
export type FaixaIdade = 'ate9' | '10a12' | '13a15' | '16mais';
export type Plataforma = 'ios' | 'android';
/** O que o responsável quer resolver primeiro (atrito declarativo do onboarding). */
export type Foco = 'videosJogos' | 'dormir' | 'brigas' | 'escola';

export type TipoCombinado = 'porDia' | 'videosJogos' | 'dormir' | 'escola';

export type Combinado = {
  id: TipoCombinado;
  /** Minutos por dia (porDia, videosJogos). */
  minutos?: number;
  /** Janela "HH:MM" (dormir, escola). */
  inicio?: string;
  fim?: string;
  /** Escola vale só seg a sex. */
  diasUteis?: boolean;
  /** Pausa consciente antes de abrir os apps da categoria. */
  pausa?: boolean;
  ligado: boolean;
};

export type Filho = {
  id: string;
  nome: string;
  faixa: FaixaIdade;
  plataforma: Plataforma;
  combinados: Combinado[];
  podePedirTempo: boolean;
  /** Preenchido quando o celular do filho entra na família. */
  pareadoEm?: string;
};

export type Pedido = {
  id: string;
  filhoId: string;
  minutos: number;
  app: string;
  motivo?: string;
  criadoEm: string;
  status: 'aberto' | 'dado' | 'negado';
};
