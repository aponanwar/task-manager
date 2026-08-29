'use client';

/**
 * Language Toggle Button (i18n)
 * ------------------------------
 * বাংলা ব্যাখ্যা:
 * এই বাটনটি দিয়ে ব্যবহারকারী এক ক্লিকে সম্পূর্ণ ওয়েবসাইটের ভাষা বাংলা অথবা ইংরেজিতে
 * পরিবর্তন করতে পারেন। কোনো ভাষা মিশ্রিত (Bangla + English একসাথে) থাকবে না।
 */

import React from 'react';
import { useLanguage } from './LanguageProvider';
import { Languages } from 'lucide-react';

export default function LanguageToggle() {
  const { language, toggleLanguage, mounted } = useLanguage();

  if (!mounted) {
    return (
      <div
        className="h-9 px-2.5 rounded-xl flex items-center justify-center text-slate-400 opacity-60 text-xs"
        aria-hidden="true"
      >
        <Languages className="w-4 h-4 mr-1" />
        <span>EN</span>
      </div>
    );
  }

  return (
    <button
      onClick={toggleLanguage}
      type="button"
      title={language === 'en' ? 'বাংলা ভাষায় পরিবর্তন করুন' : 'Switch to English'}
      aria-label="Toggle Language"
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-200 dark:hover:border-indigo-800 transition shadow-xs text-xs font-semibold cursor-pointer"
    >
      <Languages className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
      <span>{language === 'en' ? 'বাংলা' : 'English'}</span>
    </button>
  );
}
