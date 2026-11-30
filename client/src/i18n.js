import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import enTranslation from './locales/en.json';
import knTranslation from './locales/kn.json';
import hiTranslation from './locales/hi.json';

export const SUPPORTED_LANGUAGES = [
  { code: 'en-IN', name: 'English', nativeName: 'English' },
  { code: 'kn-IN', name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
  { code: 'hi-IN', name: 'Hindi', nativeName: 'हिन्दी' },
];

const savedLanguage = typeof window !== 'undefined' 
  ? localStorage.getItem('kisansetu_language') || 'en-IN'
  : 'en-IN';

const resources = {
  'en-IN': { translation: enTranslation },
  'en': { translation: enTranslation },
  'kn-IN': { translation: knTranslation },
  'kn': { translation: knTranslation },
  'hi-IN': { translation: hiTranslation },
  'hi': { translation: hiTranslation },
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: savedLanguage,
    fallbackLng: 'en-IN',
    interpolation: {
      escapeValue: false, // React already escapes values
    },
    react: {
      useSuspense: false,
    },
  });

// Keep html lang attribute in sync
if (typeof document !== 'undefined') {
  document.documentElement.lang = savedLanguage.split('-')[0] || 'en';
}

i18n.on('languageChanged', (lng) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('kisansetu_language', lng);
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lng.split('-')[0] || 'en';
  }
});

export default i18n;
