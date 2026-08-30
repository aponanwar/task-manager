'use client';

/**
 * TaskFilter Component (সার্চ, ফিল্টারিং ও কোলাবোরেশন ট্যাব টুলবার - i18n)
 * ------------------------------------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই কম্পোনেন্টটিতে ইউজার সমস্ত টাস্ক, নিজের তৈরি টাস্ক ও নিজের অ্যাসাইন করা
 * টাস্কের মধ্যে সুইচ করতে পারেন। কোনো ভাষা মিশ্রিত (Mixed) থাকবে না।
 */

import React from 'react';
import { Search, Plus, X, Globe, User, Users, ArrowUpDown, TrainFront } from 'lucide-react';
import { useLanguage } from './LanguageProvider';
import { DHAKA_METRO_STATIONS } from '@/lib/stations';

interface TaskFilterProps {
  search: string;
  onSearchChange: (val: string) => void;
  status: string;
  onStatusChange: (val: string) => void;
  priority: string;
  onPriorityChange: (val: string) => void;
  station: string;
  onStationChange: (val: string) => void;
  sortBy: string;
  onSortChange: (val: string) => void;
  activeTab: 'all' | 'my' | 'assigned';
  onTabChange: (tab: 'all' | 'my' | 'assigned') => void;
  onOpenCreateModal: () => void;
  canCreateTask: boolean;
}

export default function TaskFilter({
  search,
  onSearchChange,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
  station,
  onStationChange,
  sortBy,
  onSortChange,
  activeTab,
  onTabChange,
  onOpenCreateModal,
  canCreateTask,
}: TaskFilterProps) {
  const { t, language } = useLanguage();

  const sortOptions = [
    { label: `${t('sort_by')}: ${t('sort_newest')}`, value: 'newest' },
    { label: `${t('sort_by')}: ${t('sort_oldest')}`, value: 'oldest' },
    { label: `${t('sort_by')}: ${t('sort_due_asc')}`, value: 'due_asc' },
    { label: `${t('sort_by')}: ${t('sort_due_desc')}`, value: 'due_desc' },
    { label: `${t('sort_by')}: ${t('sort_priority_desc')}`, value: 'priority_desc' },
    { label: `${t('sort_by')}: ${t('sort_priority_asc')}`, value: 'priority_asc' },
    { label: `${t('sort_by')}: ${t('sort_title_asc')}`, value: 'title_asc' },
    { label: `${t('sort_by')}: ${t('sort_title_desc')}`, value: 'title_desc' },
  ];

  const statusOptions = [
    { label: t('status_all'), value: 'all' },
    { label: t('status_pending'), value: 'pending' },
    { label: t('status_in_progress'), value: 'in_progress' },
    { label: t('status_in_review'), value: 'in_review' },
    { label: t('status_completed'), value: 'completed' },
  ];

  const priorityOptions = [
    { label: t('priority_all'), value: 'all' },
    { label: t('priority_urgent'), value: 'urgent' },
    { label: t('priority_high'), value: 'high' },
    { label: t('priority_medium'), value: 'medium' },
    { label: t('priority_low'), value: 'low' },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs mb-6 space-y-4 transition-colors">
      {/* ফিল্টার ট্যাবসমূহ (All Tasks vs My Tasks vs Assigned to Me) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/60 rounded-2xl">
          <button
            onClick={() => onTabChange('all')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeTab === 'all'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{t('tab_all')}</span>
          </button>

          <button
            onClick={() => onTabChange('my')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeTab === 'my'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>{t('tab_my')}</span>
          </button>

          <button
            onClick={() => onTabChange('assigned')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeTab === 'assigned'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>{t('tab_assigned')}</span>
          </button>
        </div>

        {canCreateTask && (
          <button
            onClick={onOpenCreateModal}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold text-xs rounded-xl transition shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t('new_task')}</span>
          </button>
        )}
      </div>

      {/* সার্চ ও ড্রপডাউন বার */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* সার্চ বার */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={t('search_placeholder')}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-800 transition"
          />
          {search && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* ড্রপডাউনসমূহ */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
          <div className="relative flex-1 sm:flex-none">
            <select
              value={status}
              onChange={(e) => onStatusChange(e.target.value)}
              aria-label="Status Filter"
              className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="relative flex-1 sm:flex-none">
            <select
              value={priority}
              onChange={(e) => onPriorityChange(e.target.value)}
              aria-label="Priority Filter"
              className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              {priorityOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* মেট্রোরেল স্টেশন ফিল্টার */}
          <div className="relative flex-1 sm:flex-none">
            <select
              value={station}
              onChange={(e) => onStationChange(e.target.value)}
              aria-label={t('filter_all_stations')}
              className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white text-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-500 font-medium cursor-pointer"
            >
              <option value="all">{t('filter_all_stations')}</option>
              {DHAKA_METRO_STATIONS.map((s) => (
                <option key={s.id} value={s.nameEn}>
                  {language === 'bn' ? s.nameBn : s.nameEn}
                </option>
              ))}
            </select>
          </div>

          {/* সর্টিং ড্রপডাউন */}
          <div className="relative flex-1 sm:flex-none">
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              aria-label={t('sort_by')}
              className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-medium cursor-pointer"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {canCreateTask && (
            <button
              onClick={onOpenCreateModal}
              className="sm:hidden w-full px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl transition shadow-xs flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{t('new_task')}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
