"use client";
import { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { isLanguage, languageDirection, type Language } from '@/lib/languages';
import { translate, type Catalog } from '@/lib/translate';
export { languageNameMap, type Language } from '@/lib/languages';
export type Translations = Partial<Record<Language, string>>;
interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (translations: Translations) => string;
}
const LanguageContext = createContext<LanguageContextType | undefined>(undefined);
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');
  const [catalog, setCatalog] = useState<{ language: Language; text: Catalog }>({ language: 'en', text: {} });
  useEffect(() => {
    let active = true;
    if (language === 'en') { setCatalog({ language, text: {} }); return; }
    import(`../locales/${language}.json`).then(module => {
      if (active) setCatalog({ language, text: module.default });
    }).catch(() => { if (active) setCatalog({ language, text: {} }); });
    return () => { active = false; };
  }, [language]);
  useEffect(() => {
    try {
      const saved = localStorage.getItem('kisan-language');
      if (isLanguage(saved)) setLanguageState(saved);
    } catch { /* Session preference remains available. */ }
  }, []);
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = languageDirection(language);
  }, [language]);
  const setLanguage = (value: Language) => {
    if (!isLanguage(value)) return;
    setLanguageState(value);
    try { localStorage.setItem('kisan-language', value); } catch { /* Session only. */ }
  };
  const t = (translations: Translations) => (language !== 'en' && catalog.language === language && translations.en ? translate(catalog.text, translations.en) : undefined) || translations[language] || translations.en || '';
  return <LanguageContext.Provider value={{ language, setLanguage, t }}>{children}</LanguageContext.Provider>;
}
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage requires LanguageProvider');
  return context;
}
