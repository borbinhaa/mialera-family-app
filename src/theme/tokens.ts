import { Platform, StyleSheet } from 'react-native';

export const colors = {
  bgCanvas: '#EEF0EA',
  bgApp: '#F7F8F5',
  bgCard: '#FFFFFF',

  ink: '#2E3330',
  ink60: 'rgba(46,51,48,0.55)',
  ink50: 'rgba(46,51,48,0.5)',
  ink42: 'rgba(46,51,48,0.42)',
  ink40: 'rgba(46,51,48,0.4)',
  ink38: 'rgba(46,51,48,0.38)',
  ink18: 'rgba(46,51,48,0.18)',
  ink14: 'rgba(46,51,48,0.14)',
  ink12: 'rgba(46,51,48,0.12)',
  ink10: 'rgba(46,51,48,0.1)',
  ink09: 'rgba(46,51,48,0.09)',
  ink08: 'rgba(46,51,48,0.08)',
  ink07: 'rgba(46,51,48,0.07)',
  ink06: 'rgba(46,51,48,0.06)',

  green: '#7FA57C',
  greenDeep: '#5E8C63',
  greenInk: '#3F6B45',
  greenSoft: '#EDF2EA',
  greenLight: '#A7C5A1',
  greenBorder: 'rgba(126,165,124,0.55)',
  greenBorderSoft: 'rgba(126,165,124,0.5)',
  greenBorderFaint: 'rgba(126,165,124,0.4)',
  teal: '#74AFA8',
  tealSoft: '#DDEAE7',
  tealInk: '#4C8B84',

  darkSession: '#14453F',
  paper: '#F7F8F5',
  paper75: 'rgba(247,248,245,0.75)',
  paper60: 'rgba(247,248,245,0.6)',
  paper55: 'rgba(247,248,245,0.55)',
  paperBorder: 'rgba(247,248,245,0.14)',

  sandBg: '#F1EDE4',
  sandInk: '#8A6A2F',
  sandText: '#A98A50',
  sandBorder: 'rgba(169,138,80,0.3)',
  sandBar: '#E8D4B2',

  /** Escala de sequência: recompensa conquistada, nunca aviso de estouro. */
  fireBg: '#FFF1DC',
  fireBorder: 'rgba(214,140,40,0.35)',
  fireInk: '#8A4E12',
  fireDot: '#F5A623',

  gradientTop: '#DCE7D6',

  /**
   * Black Friday do Bento: dourado sobre o escuro da campanha (`darkSession`).
   * Só aparece com a campanha ligada. Nada de vermelho (STYLEGUIDE).
   * Contraste: dourado sobre `darkSession` ≈ 6,4:1; `bfInk` sobre dourado ≈ 9:1.
   */
  bfGold: '#E6C47A',
  bfGoldSoft: 'rgba(230,196,122,0.14)',
  bfGoldBorder: 'rgba(230,196,122,0.5)',
  /** Texto sobre o dourado. */
  bfInk: '#2B230F',
} as const;

export const fonts = {
  nunito600: 'NunitoSans_600SemiBold',
  nunito700: 'NunitoSans_700Bold',
  nunito800: 'NunitoSans_800ExtraBold',
  inter400: 'Inter_400Regular',
  inter500: 'Inter_500Medium',
  inter600: 'Inter_600SemiBold',
  inter700: 'Inter_700Bold',
} as const;

/**
 * Escala de espaçamento (base 4 do design; valores nomeados pelos usos do protótipo).
 * Use sempre estes tokens — nada de números mágicos em telas.
 */
export const spacing = {
  /** gap mínimo entre elementos colados (2) */
  hairline: 2,
  /** micro-gap: título ↔ subtítulo (4) */
  xxs: 4,
  /** gaps pequenos: chips, radios, botões empilhados (7–9 → 8) */
  xs: 8,
  /** gap padrão entre linhas internas de cartão (10) */
  sm: 10,
  /** gap padrão entre cartões (12) */
  md: 12,
  /** padding interno de cartão compacto / gaps médios (14) */
  lg: 14,
  /** padding interno de cartão (16) */
  xl: 16,
  /** margem lateral de telas de lista (18–20 → 20) */
  screen: 20,
  /** margem lateral do onboarding (24) */
  screenWide: 24,
  /** respiro grande: topo de títulos do onboarding (18–22 → 20) */
  section: 20,
} as const;

export const radius = {
  card: 20,
  cardInner: 16,
  button: 26,
  buttonTall: 27,
  chip: 19,
  tile: 11,
  toast: 16,
  /** ficha do fallback de ícone (AppIconRow) */
  iconTile: 7,
  /** círculo a partir de qualquer largura/altura — independe do tamanho do elemento */
  round: 999,
} as const;

export const cardShadow = {
  shadowColor: colors.ink,
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.04,
  shadowRadius: 3,
  elevation: 1,
} as const;

/**
 * Sombra colorida (o brilho verde dos botões principais).
 *
 * No iOS são as props `shadow*`. O Android ignora cor e opacidade delas e
 * desenha a `elevation` dele, cinza e dura: o brilho verde virava uma sombra
 * suja. Lá a sombra sai por `boxShadow` (suportado desde o RN 0.76), com o
 * desfoque em dobro porque o `shadowRadius` do iOS é meio desfoque do CSS.
 */
function glow(color: string, rgb: string, y: number, radius: number, opacity: number, elevation: number) {
  return Platform.select({
    android: { boxShadow: `0px ${y}px ${radius * 2}px rgba(${rgb},${opacity})` },
    default: {
      shadowColor: color,
      shadowOffset: { width: 0, height: y },
      shadowOpacity: opacity,
      shadowRadius: radius,
      elevation,
    },
  });
}

export const fabShadow = glow('#7EA57C', '126,165,124', 9, 12, 0.9, 8);

/** O botão grande da sessão de foco: o mesmo brilho, um pouco maior. */
export const ctaShadow = glow('#7EA57C', '126,165,124', 10, 14, 0.95, 8);

export const toastShadow = glow(colors.ink, '46,51,48', 12, 18, 0.7, 10);

export const type = StyleSheet.create({
  h1: {
    fontFamily: fonts.nunito800,
    fontSize: 26,
    lineHeight: 29,
    letterSpacing: -0.26,
    color: colors.ink,
  },
  h2: {
    fontFamily: fonts.nunito700,
    fontSize: 17,
    lineHeight: 21,
    color: colors.ink,
  },
  lb: {
    fontFamily: fonts.inter600,
    fontSize: 10,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    color: colors.ink42,
  },
  mut: {
    fontFamily: fonts.inter400,
    fontSize: 12.5,
    lineHeight: 19,
    color: colors.ink60,
  },
  body: {
    fontFamily: fonts.inter500,
    fontSize: 12.5,
    lineHeight: 19,
    color: colors.ink,
  },
});
