import 'intl-pluralrules';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import ptBR from './locales/pt-BR/familia.json';

/**
 * Por enquanto só pt-BR, o idioma-fonte do Mialera. Inglês e espanhol entram
 * antes da loja, no mesmo formato de pasta por idioma do mialera-app.
 */
export const resources = { 'pt-BR': { translation: ptBR } } as const;

void i18n.use(initReactI18next).init({
  resources,
  lng: 'pt-BR',
  fallbackLng: 'pt-BR',
  interpolation: { escapeValue: false },
  returnNull: false,
});

export default i18n;
