'use client';

/**
 * Admin User Management & Role Control Dashboard
 * ----------------------------------------------
 * বাংলা ব্যাখ্যা:
 * শুধুমাত্র অ্যাডমিন ব্যবহারকারীদের জন্য উন্মুক্ত এই ড্যাশবোর্ডে প্রতিষ্ঠানের
 * সমস্ত ইউজারদের তালিকা দেখা, ফিল্টার করা এবং যেকোনো ইউজারের রোল পরিবর্তন করা যায়।
 */

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import api from '@/lib/api';
import {
  ShieldCheck,
  Shield,
  Eye,
  Users,
  Search,
  ArrowLeft,
  Loader2,
  CheckCircle,
  AlertCircle,
  X,
  User as UserIcon,
} from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import LanguageToggle from '@/components/LanguageToggle';
import { useLanguage } from '@/components/LanguageProvider';

interface UserData {
  id: string;
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  role: 'admin' | 'member' | 'viewer';
  createdAt?: string;
}

export default function AdminUsersPage() {
  const router = useRouter();
  const { data: session, status: authStatus } = useSession();
  const { t, language } = useLanguage();

  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // অ্যাডমিন অথেনটিকেশন রিডাইরেক্ট গার্ড
  useEffect(() => {
    if (authStatus === 'unauthenticated') {
      router.push('/login');
    } else if (authStatus === 'authenticated' && session?.user?.role !== 'admin') {
      router.push('/dashboard');
    }
  }, [authStatus, session, router]);

  // ইউজার তালিকা ফেচ করা
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/users');
      setUsers(res.data.users || []);
    } catch (err: any) {
      console.error(err);
      showToast(err.response?.data?.error || err.message || t('role_change_error'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authStatus === 'authenticated' && session?.user?.role === 'admin') {
      fetchUsers();
    }
  }, [authStatus, session]);

  // রোল আপডেট হ্যান্ডলার
  const handleRoleChange = async (userId: string, newRole: 'admin' | 'member' | 'viewer') => {
    try {
      setUpdatingUserId(userId);
      const res = await api.patch(`/api/users/${userId}`, { role: newRole });
      
      setUsers((prev) =>
        prev.map((u) => (u.id === userId || u._id === userId ? { ...u, role: newRole } : u))
      );

      showToast(res.data.message || t('role_change_success'), 'success');
    } catch (err: any) {
      console.error(err);
      showToast(
        err.response?.data?.error || err.message || t('role_change_error'),
        'error'
      );
    } finally {
      setUpdatingUserId(null);
    }
  };

  // পরিসংখ্যান ক্যালকুলেশন
  const stats = useMemo(() => {
    const total = users.length;
    const admins = users.filter((u) => u.role === 'admin').length;
    const members = users.filter((u) => u.role === 'member').length;
    const viewers = users.filter((u) => u.role === 'viewer').length;
    return { total, admins, members, viewers };
  }, [users]);

  // সার্চ ফিল্টারিং
  const filteredUsers = useMemo(() => {
    if (!search.trim()) return users;
    const q = search.toLowerCase().trim();
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
    );
  }, [users, search]);

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return {
          label: t('admin_badge'),
          className:
            'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800',
          icon: ShieldCheck,
        };
      case 'viewer':
        return {
          label: t('viewer_badge'),
          className:
            'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800',
          icon: Eye,
        };
      case 'member':
      default:
        return {
          label: t('member_badge'),
          className:
            'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
          icon: Shield,
        };
    }
  };

  if (authStatus === 'loading' || (session && session.user?.role !== 'admin')) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
          <p className="text-xs text-slate-500">{t('loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-b from-white via-slate-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 transition-colors">
      {/* নোটিফিকেশন টোস্ট */}
      {notification && (
        <div
          className={`fixed top-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl border text-xs font-semibold animate-in fade-in slide-in-from-top-4 duration-200 ${
            notification.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/80 border-emerald-300 text-emerald-800 dark:text-emerald-200'
              : 'bg-red-50 dark:bg-red-950/80 border-red-300 text-red-800 dark:text-red-200'
          }`}
        >
          {notification.type === 'success' ? (
            <CheckCircle className="w-4 h-4 text-emerald-600" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* হেডার ন্যাভ */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              title={t('back_to_dashboard')}
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                  {t('admin_users_title')}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 border border-rose-200 dark:border-rose-900">
                  {t('role_admin')}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
                {t('admin_users_sub')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* মেইন কনটেন্ট এরিয়া */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* পরিসংখ্যান কার্ড গ্রিড */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-3.5">
            <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {t('total_users_stat')}
              </p>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{stats.total}</h3>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-3.5">
            <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {t('admins_stat')}
              </p>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{stats.admins}</h3>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-3.5">
            <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {t('members_stat')}
              </p>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{stats.members}</h3>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-3.5">
            <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {t('viewers_stat')}
              </p>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{stats.viewers}</h3>
            </div>
          </div>
        </div>

        {/* সার্চ বার ও ইউজার টেবিল কার্ড */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 space-y-5">
          {/* সার্চ ফিল্টার */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative max-w-md w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={t('search_users_placeholder')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500 transition"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Showing <span className="font-bold text-slate-800 dark:text-slate-200">{filteredUsers.length}</span> users
            </p>
          </div>

          {/* ইউজার টেবিল */}
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-3" />
              <p className="text-xs text-slate-500">{t('loading')}</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-16 text-slate-500 dark:text-slate-400 text-xs">
              No users found matching your search.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-100 dark:border-slate-800">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-3 px-4">{t('user_col_name')}</th>
                    <th className="py-3 px-4">{t('user_col_role')}</th>
                    <th className="py-3 px-4">{t('user_col_actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {filteredUsers.map((u) => {
                    const roleInfo = getRoleBadge(u.role);
                    const RoleIcon = roleInfo.icon;
                    const isUpdating = updatingUserId === (u.id || u._id);

                    return (
                      <tr
                        key={u.id || u._id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition"
                      >
                        {/* ব্যবহারকারী তথ্য */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            {u.image ? (
                              <img
                                src={u.image}
                                alt={u.name}
                                className="w-9 h-9 rounded-full object-cover ring-2 ring-indigo-500/20"
                              />
                            ) : (
                              <div className="w-9 h-9 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-indigo-300 flex items-center justify-center font-bold text-sm">
                                {u.name ? u.name.charAt(0).toUpperCase() : <UserIcon className="w-4 h-4" />}
                              </div>
                            )}
                            <div>
                              <p className="font-semibold text-slate-900 dark:text-white">
                                {u.name}
                              </p>
                              <p className="text-[11px] text-slate-400 dark:text-slate-500">
                                {u.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* বর্তমান রোল ব্যাজ */}
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-md border ${roleInfo.className}`}
                          >
                            <RoleIcon className="w-3 h-3" />
                            <span>{roleInfo.label}</span>
                          </span>
                        </td>

                        {/* রোল পরিবর্তন অপশন */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <select
                              disabled={isUpdating}
                              value={u.role}
                              onChange={(e) =>
                                handleRoleChange(
                                  u.id || u._id,
                                  e.target.value as 'admin' | 'member' | 'viewer'
                                )
                              }
                              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 cursor-pointer"
                            >
                              <option value="admin">{t('role_admin')}</option>
                              <option value="member">{t('role_member')}</option>
                              <option value="viewer">{t('role_viewer')}</option>
                            </select>
                            {isUpdating && (
                              <Loader2 className="w-4 h-4 text-indigo-600 animate-spin" />
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
