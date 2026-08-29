'use client';

/**
 * Language Context & Provider (i18n)
 * -----------------------------------
 * বাংলা ব্যাখ্যা:
 * এই প্রোভাইডারটি সম্পূর্ণ অ্যাপ্লিকেশনে ভাষা নিয়ন্ত্রণ করে (বাংলা অথবা ইংরেজি)।
 * ব্যবহারকারী যখন ভাষা পরিবর্তন করেন, তখন সমস্ত পেইজের টেক্সট স্বয়ংক্রিয়ভাবে
 * নির্বাচিত ভাষায় রূপান্তরিত হয় এবং ব্রাউজারের localStorage-এ সংরক্ষিত থাকে।
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import { translations, Language, TranslationKey } from '@/lib/translations';

interface LanguageContextType {
  language: Language;
  mounted: boolean;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'en',
  mounted: false,
  setLanguage: () => {},
  toggleLanguage: () => {},
  t: (key: TranslationKey) => translations.en[key] || key,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem('taskmanager_lang') as Language | null;
      if (savedLang === 'bn' || savedLang === 'en') {
        setLanguageState(savedLang);
      }
    } catch (e) {
      console.error(e);
    }
    setMounted(true);
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('taskmanager_lang', lang);
    } catch (e) {
      console.error(e);
    }
  };

  const toggleLanguage = () => {
    const nextLang = language === 'en' ? 'bn' : 'en';
    setLanguage(nextLang);
  };

  const t = (key: TranslationKey): string => {
    return translations[language]?.[key] || translations.en[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, mounted, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
