'use client';

/**
 * Navbar Component (টপ ন্যাভিগেশন বার)
 * -------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই কম্পোনেন্টটি অ্যাপের হেডার হিসেবে কাজ করে।
 * ব্যবহারকারী লগইন অবস্থায় থাকলে তার নাম, ছবি ও লগআউট বাটন প্রদর্শন করে।
 */

import React from 'react';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { CheckSquare, LogOut, User as UserIcon, Plus } from 'lucide-react';

interface NavbarProps {
  onOpenCreateModal?: () => void;
}

export default function Navbar({ onOpenCreateModal }: NavbarProps) {
  const { data: session } = useSession();

  return (
    <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* লোগো ও ব্র্যান্ড নাম */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="bg-indigo-600 group-hover:bg-indigo-700 text-white p-2 rounded-xl transition shadow-md shadow-indigo-200 dark:shadow-none">
              <CheckSquare className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                Task<span className="text-indigo-600 dark:text-indigo-400">Manager</span>
              </span>
              <span className="hidden sm:inline-block ml-2 text-xs font-medium px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 rounded-full border border-indigo-100 dark:border-indigo-900">
                PostgreSQL Raw
              </span>
            </div>
          </Link>

          {/* ডান পাশের অ্যাকশন ও ইউজার মেনু */}
          <div className="flex items-center space-x-3">
            {session?.user ? (
              <>
                {onOpenCreateModal && (
                  <button
                    onClick={onOpenCreateModal}
                    className="hidden sm:inline-flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition shadow-sm hover:shadow"
                  >
                    <Plus className="w-4 h-4 mr-1.5" />
                    নতুন টাস্ক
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
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 leading-tight">
                        {session.user.name || 'User'}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[150px]">
                        {session.user.email}
                      </p>
                    </div>
                  </div>

                  {/* লগআউট বাটন */}
                  <button
                    onClick={() => signOut({ callbackUrl: '/login' })}
                    title="লগআউট করুন"
                    className="p-2 text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  href="/login"
                  className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
                >
                  লগইন
                </Link>
                <Link
                  href="/signup"
                  className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition shadow-sm"
                >
                  সাইন আপ
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
