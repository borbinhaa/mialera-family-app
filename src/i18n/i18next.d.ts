import 'i18next';
import type ptBR from './locales/pt-BR/familia.json';

declare module 'i18next' {
  interface CustomTypeOptions {
    resources: { translation: typeof ptBR };
  }
}
