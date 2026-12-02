import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import de from './de.json';
import en from './en.json';
import tr from './tr.json';
import fa from './fa.json';
import faHawar from './fa-hawar.json';
import { ScriptType, SourceLanguage } from '../types/content';

export const resources = {
  de: { translation: de },
  en: { translation: en },
  tr: { translation: tr },
  fa: { translation: fa },
  fa_hawar: { translation: faHawar },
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

export function setAppLanguage(lang: SourceLanguage, persianScript: ScriptType = 'arabic') {
  const target = lang === 'fa' && persianScript === 'hawar' ? 'fa_hawar' : lang;
  if (i18n.language !== target) {
    i18n.changeLanguage(target);
  }
}

export default i18n;
