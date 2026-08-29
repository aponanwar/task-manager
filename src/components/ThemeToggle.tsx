'use client';

/**
 * Theme Toggle Button (Hydration-Safe)
 * -------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই বাটনটি দিয়ে ব্যবহারকারী এক ক্লিকে ডার্ক এবং লাইট মোডে সুইচ করতে পারেন।
 * SSR এবং Client Hydration এর অমিল (Hydration Mismatch Error) প্রতিরোধ করার জন্য
 * মাউন্ট হওয়া পর্যন্ত নিরাপদ প্লেসহোল্ডার রেন্ডার করা হয়।
 */

import React from 'react';
import { useTheme } from './ThemeProvider';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle() {
  const { theme, toggleTheme, mounted } = useTheme();

  // মাউন্ট হওয়ার পূর্বে নিউট্রাল প্লেসহোল্ডার রেন্ডার করা যাতে কোনো Hydration Mismatch না ঘটে
  if (!mounted) {
    return (
      <div
        className="w-9 h-9 p-2 rounded-xl flex items-center justify-center text-slate-400 opacity-60"
        aria-hidden="true"
      >
        <Moon className="w-5 h-5" />
      </div>
    );
  }

  return (
    <button
      onClick={toggleTheme}
      type="button"
      title={theme === 'dark' ? 'লাইট মোডে পরিবর্তন করুন' : 'ডার্ক মোডে পরিবর্তন করুন'}
      aria-label="Toggle Theme"
      className="p-2 rounded-xl text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition shadow-xs cursor-pointer"
    >
      {theme === 'dark' ? (
        <Sun className="w-5 h-5 transition-transform rotate-0 hover:rotate-45 text-amber-500" />
      ) : (
        <Moon className="w-5 h-5 transition-transform rotate-0 hover:-rotate-12 text-slate-600" />
      )}
    </button>
  );
}
