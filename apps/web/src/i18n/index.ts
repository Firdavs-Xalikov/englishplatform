import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en';
import ru from './ru';
import uz from './uz';

const saved = localStorage.getItem('ushd_lang') ?? 'en';

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ru: { translation: ru },
    uz: { translation: uz },
  },
  lng: saved,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export function setLanguage(lang: string) {
  localStorage.setItem('ushd_lang', lang);
  i18n.changeLanguage(lang);
}

export default i18n;
