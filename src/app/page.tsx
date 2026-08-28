/**
 * Home / Landing Page (হোম পেইজ)
 * ------------------------------
 * বাংলা ব্যাখ্যা:
 * এই পেইজটি ভিজিট করলে যদি ইউজার ইতিমধ্যে লগইন করা থাকে, তবে স্বয়ংক্রিয়ভাবে
 * /dashboard এ পাঠিয়ে দিবে। অন্যথায় আকর্ষণীয় ল্যান্ডিং পেইজ প্রদর্শন করবে।
 */

import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import {
  CheckSquare,
  Database,
  ShieldCheck,
  Zap,
  Layers,
  ArrowRight,
  Sparkles,
  CheckCircle,
} from 'lucide-react';

export default async function HomePage() {
  const session = await getServerSession(authOptions);

  // ইউজার লগইন থাকলে ড্যাশবোর্ডে রিডাইরেক্ট
  if (session?.user) {
    redirect('/dashboard');
  }

  return (
    <div className="min-h-screen flex flex-col bg-linear-to-b from-slate-50 via-white to-indigo-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {/* হেডার / ন্যাভিগেশন */}
      <header className="border-b border-slate-200/60 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 text-white p-2 rounded-xl shadow-md shadow-indigo-200 dark:shadow-none">
              <CheckSquare className="w-6 h-6" />
            </div>
            <span className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              Task<span className="text-indigo-600 dark:text-indigo-400">Manager</span>
            </span>
          </div>

          <div className="flex items-center space-x-3">
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
            >
              লগইন
            </Link>
            <Link
              href="/signup"
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition shadow-sm"
            >
              রেজিস্ট্রেশন
            </Link>
          </div>
        </div>
      </header>

      {/* হিরো সেকশন (Hero Section) */}
      <section className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Next.js 14+ & Raw PostgreSQL</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight max-w-4xl leading-tight">
          আপনার দৈনন্দিন কাজগুলোকে সহজে পরিচালনা করুন{' '}
          <span className="text-transparent bg-clip-text bg-linear-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400">
            Task Manager
          </span>{' '}
          দিয়ে
        </h1>

        <p className="mt-6 text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl">
          কোনো ORM ছাড়া সম্পূর্ণ Raw PostgreSQL কোয়েরি, ইমেইল/পাসওয়ার্ড ও গুগল লগইন সুবিধা এবং সম্পূর্ণ CRUD অপারেশনসহ তৈরি আধুনিক টাস্ক ম্যানেজার।
        </p>

        {/* কল টু অ্যাকশন বাটনসমূহ */}
        <div className="mt-8 flex flex-col sm:flex-row items-center gap-4">
          <Link
            href="/signup"
            className="w-full sm:w-auto px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold rounded-2xl transition shadow-xl shadow-indigo-200 dark:shadow-none flex items-center justify-center gap-2 group"
          >
            <span>বিনামূল্যে শুরু করুন</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            href="/login"
            className="w-full sm:w-auto px-8 py-3.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-800 dark:text-white font-semibold rounded-2xl border border-slate-200 dark:border-slate-700 transition shadow-xs"
          >
            বিদ্যমান একাউন্টে প্রবেশ করুন
          </Link>
        </div>

        {/* মূল ফিচারসমূহ (Feature Grid) */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 text-left w-full">
          {/* ফিচার ১: Raw PostgreSQL */}
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md transition">
            <div className="w-12 h-12 bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center mb-6">
              <Database className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
              Raw PostgreSQL (No ORM)
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              সরাসরি প্যারামিটারাইজড SQL কোয়েরি এবং কানেকশন পুলিং ব্যবহার করা হয়েছে যা অত্যন্ত দ্রুত এবং এসকিউএল ইনজেকশন প্রতিরোধে শতভাগ নিরাপদ।
            </p>
          </div>

          {/* ফিচার ২: Authentication */}
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md transition">
            <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center mb-6">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
              নিরাপদ লগইন ও গুগল অথেনটিকেশন
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Bcryptjs দিয়ে পাসওয়ার্ড হ্যাশিং এবং এক ক্লিকে Google OAuth দিয়ে দ্রুত লগইন সুবিধা সংযুক্ত।
            </p>
          </div>

          {/* ফিচার ৩: Full CRUD & Filter */}
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md transition">
            <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center mb-6">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
              সম্পূর্ণ CRUD ও লাইভ সার্চ
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              টাস্ক তৈরি, স্ট্যাটাস পরিবর্তন, এডিট, ফিল্টারিং, অগ্রাধিকার নির্ধারণ ও এক ক্লিকে ডিলিট করার সুবিধা।
            </p>
          </div>
        </div>
      </section>

      {/* ফুটার */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
        <p>Task Manager App &bull; Built with Next.js, TypeScript & PostgreSQL</p>
      </footer>
    </div>
  );
}
