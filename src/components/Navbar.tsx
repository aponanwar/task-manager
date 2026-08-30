'use client';

/**
 * Navbar Component (টপ ন্যাভিগেশন বার - i18n & Theme Toggle)
 * -----------------------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই কম্পোনেন্টটি অ্যাপের হেডার হিসেবে কাজ করে।
 * এতে লোগো, ভাষা পরিবর্তন (বাংলা/English) টগল, ডার্ক/লাইট মোড টগল,
 * ইউজারের রোল ব্যাজ এবং প্রোফাইল তথ্য প্রদর্শিত হয়।
 */

import React from 'react';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { CheckSquare, LogOut, User as UserIcon, Plus, Shield, ShieldCheck, Eye } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import LanguageToggle from './LanguageToggle';
import { useLanguage } from './LanguageProvider';

interface NavbarProps {
  onOpenCreateModal?: () => void;
}

export default function Navbar({ onOpenCreateModal }: NavbarProps) {
  const { data: session } = useSession();
  const { t } = useLanguage();
  const userRole = session?.user?.role || 'member';

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return {
          label: t('admin_badge'),
          className: 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800',
          icon: ShieldCheck,
        };
      case 'viewer':
        return {
          label: t('viewer_badge'),
          className: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800',
          icon: Eye,
        };
      case 'member':
      default:
        return {
          label: t('member_badge'),
          className: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
          icon: Shield,
        };
    }
  };

  const roleInfo = getRoleBadge(userRole);
  const RoleIcon = roleInfo.icon;

  return (
    <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 shadow-xs transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* লোগো ও ব্র্যান্ড নাম */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="bg-indigo-600 group-hover:bg-indigo-700 text-white p-2 rounded-xl transition shadow-md shadow-indigo-200 dark:shadow-none">
              <CheckSquare className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                {t('app_name')}<span className="text-indigo-600 dark:text-indigo-400">{t('app_name_highlight')}</span>
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-semibold px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 rounded-full border border-emerald-200 dark:border-emerald-900">
                MongoDB Atlas
              </span>
            </div>
          </Link>

          {/* ডান পাশের অ্যাকশন: ভাষা টগল, থিম টগল ও ইউজার মেনু */}
          <div className="flex items-center space-x-2.5">
            {/* ভাষা পরিবর্তন বাটন (Bangla ⇄ English) */}
            <LanguageToggle />

            {/* ডার্ক / লাইট মোড টগল বাটন */}
            <ThemeToggle />

            {session?.user ? (
              <>
                {userRole === 'admin' && (
                  <Link
                    href="/admin/users"
                    className="inline-flex items-center px-3 py-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-xs font-semibold rounded-xl transition cursor-pointer"
                    title={t('admin_users_title')}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
                    <span>{t('nav_manage_users')}</span>
                  </Link>
                )}

                {onOpenCreateModal && userRole !== 'viewer' && (
                  <button
                    onClick={onOpenCreateModal}
                    className="hidden sm:inline-flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition shadow-xs cursor-pointer"
                  >
                    <Plus className="w-4 h-4 mr-1.5" />
                    {t('new_task')}
                  </button>
                )}

                {/* ইউজার প্রোফাইল তথ্য */}
                <div className="flex items-center space-x-3 pl-2 border-l border-slate-200 dark:border-slate-800">
                  <div className="flex items-center space-x-2">
                    {session.user.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={session.user.image}
                        alt={session.user.name || 'User'}
                        className="w-9 h-9 rounded-full ring-2 ring-indigo-500/20 object-cover"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-indigo-300 flex items-center justify-center font-bold text-sm">
                        {session.user.name ? session.user.name.charAt(0).toUpperCase() : <UserIcon className="w-4 h-4" />}
                      </div>
                    )}
                    <div className="hidden md:block text-left">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-tight">
                          {session.user.name || 'User'}
                        </p>
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-md border ${roleInfo.className}`}
                        >
                          <RoleIcon className="w-2.5 h-2.5" />
                          <span>{roleInfo.label}</span>
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[140px]">
                        {session.user.email}
                      </p>
                    </div>
                  </div>

                  {/* লগআউট বাটন */}
                  <button
                    onClick={() => signOut({ callbackUrl: '/login' })}
                    title={t('logout')}
                    className="p-2 text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-xl transition cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-2">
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
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
