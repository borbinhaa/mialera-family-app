/** Faixas de idade do onboarding. A sugestão de combinados sai daqui. */
export type FaixaIdade = 'ate9' | '10a12' | '13a15' | '16mais';
export type Plataforma = 'ios' | 'android';
/** Objetivos do responsável no onboarding (escolha múltipla; o primeiro tocado vem primeiro). */
export type Foco = 'tempo' | 'escola' | 'dormir' | 'brigas' | 'jogos' | 'videosRedes' | 'familia';

/** Combinados de tempo total e de horário. Os limites por tipo de app ficam nos grupos. */
export type TipoCombinado = 'porDia' | 'dormir' | 'escola' | 'jantar';

export type Combinado = {
  id: TipoCombinado;
  /** Minutos por dia (porDia). */
  minutos?: number;
  /** Janela "HH:MM" (dormir, escola, jantar). */
  inicio?: string;
  fim?: string;
  /** Escola vale só seg a sex. */
  diasUteis?: boolean;
  ligado: boolean;
};

/** Grupos de apps com regra própria. Ligações, mensagens, mapas e apps da escola ficam sempre liberados. */
export type Grupo = 'redes' | 'videos' | 'jogos';
export type EstadoGrupo = 'limite' | 'bloqueado' | 'liberado';

export type RegraGrupo = {
  estado: EstadoGrupo;
  /** Minutos por dia quando o estado é "limite". */
  minutos: number;
  /** Minutos no sábado e no domingo, quando o grupo tem regra de fim de semana. */
  minutosFds?: number;
  /** Pausa consciente antes de abrir os apps do grupo. */
  pausa: boolean;
};

export type Grupos = Record<Grupo, RegraGrupo>;

export type Filho = {
  id: string;
  nome: string;
  /** Idade informada no onboarding; a faixa sai dela. */
  idade?: number;
  faixa: FaixaIdade;
  plataforma: Plataforma;
  combinados: Combinado[];
  /** Regras por grupo de apps (redes, vídeos, jogos). */
  grupos: Grupos;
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
