import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import de from './de.json';
import en from './en.json';
import tr from './tr.json';
import { SourceLanguage } from '../types/content';

export const resources = {
  de: { translation: de },
  en: { translation: en },
  tr: { translation: tr },
} as const;

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources,
    lng: 'de',
    fallbackLng: 'de',
    interpolation: {
      escapeValue: false,
    },
  });
}

export function setAppLanguage(lang: SourceLanguage) {
  if (i18n.language !== lang) {
    i18n.changeLanguage(lang);
  }
}

export default i18n;
