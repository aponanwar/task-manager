'use client';

/**
 * HomeClient Component (ল্যান্ডিং পেইজ - i18n)
 * --------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই কম্পোনেন্টটি হোম/ল্যান্ডিং পেইজের কনটেন্ট ব্যবহারকারীর নির্বাচিত ভাষা
 * (বাংলা অথবা ইংরেজি) অনুসারে প্রদর্শন করে।
 */

import React from 'react';
import Link from 'next/link';
import {
  CheckSquare,
  Database,
  ArrowRight,
  Sparkles,
  Users,
  KeyRound,
} from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import LanguageToggle from './LanguageToggle';
import { useLanguage } from './LanguageProvider';

export default function HomeClient() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 transition-colors">
      {/* হেডার / ন্যাভিগেশন */}
      <header className="border-b border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 text-white p-2 rounded-xl shadow-md shadow-indigo-200 dark:shadow-none">
              <CheckSquare className="w-6 h-6" />
            </div>
            <span className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              {t('app_name')}<span className="text-indigo-600 dark:text-indigo-400">{t('app_name_highlight')}</span>
            </span>
          </div>

          <div className="flex items-center space-x-2.5">
            <LanguageToggle />
            <ThemeToggle />
            <Link
              href="/login"
              className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
            >
              {t('login')}
            </Link>
            <Link
              href="/signup"
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition shadow-xs"
            >
              {t('signup')}
            </Link>
          </div>
        </div>
      </header>

      {/* হিরো সেকশন */}
      <section className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{t('hero_badge')}</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight max-w-4xl leading-tight">
          {t('hero_title_1')}{' '}
          <span className="text-transparent bg-clip-text bg-linear-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400">
            Task Manager
          </span>
        </h1>

        <p className="mt-6 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
          {t('hero_subtitle')}
        </p>

        {/* কল টু অ্যাকশন বাটনসমূহ */}
        <div className="mt-8 flex flex-col sm:flex-row items-center gap-4">
          <Link
            href="/signup"
            className="w-full sm:w-auto px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold rounded-2xl transition shadow-xl shadow-indigo-200 dark:shadow-none flex items-center justify-center gap-2 group cursor-pointer"
          >
            <span>{t('get_started')}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            href="/login"
            className="w-full sm:w-auto px-8 py-3.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-800 dark:text-white font-semibold rounded-2xl border border-slate-200 dark:border-slate-700 transition shadow-xs cursor-pointer"
          >
            {t('existing_account')}
          </Link>
        </div>

        {/* ফিচার গ্রিড */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 text-left w-full">
          {/* ফিচার ১: MongoDB Atlas */}
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md transition">
            <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center mb-6">
              <Database className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
              {t('feature_1_title')}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {t('feature_1_desc')}
            </p>
          </div>

          {/* ফিচার ২: RBAC & Multi-Assignees */}
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md transition">
            <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center mb-6">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
              {t('feature_2_title')}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {t('feature_2_desc')}
            </p>
          </div>

          {/* ফিচার ৩: OTP Password Reset & Theme Toggle */}
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md transition">
            <div className="w-12 h-12 bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 rounded-2xl flex items-center justify-center mb-6">
              <KeyRound className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
              {t('feature_3_title')}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {t('feature_3_desc')}
            </p>
          </div>
        </div>
      </section>

      {/* ফুটার */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
        <p>{t('footer_text')}</p>
      </footer>
    </div>
  );
}
