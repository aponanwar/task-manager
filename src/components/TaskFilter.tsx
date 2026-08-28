'use client';

/**
 * TaskFilter Component (সার্চ ও ফিল্টারিং টুলবার)
 * ---------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই কম্পোনেন্টটি ইউজারকে টাস্ক সার্চ করা এবং স্ট্যাটাস ও প্রায়োরিটি অনুযায়ী
 * ফিল্টার করার সুবিধা দেয়।
 */

import React from 'react';
import { Search, Plus, Filter, X } from 'lucide-react';
import { TaskStatus, TaskPriority } from '@/types';

interface TaskFilterProps {
  search: string;
  onSearchChange: (val: string) => void;
  status: string;
  onStatusChange: (val: string) => void;
  priority: string;
  onPriorityChange: (val: string) => void;
  onOpenCreateModal: () => void;
}

export default function TaskFilter({
  search,
  onSearchChange,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
  onOpenCreateModal,
}: TaskFilterProps) {
  const statusOptions: { label: string; value: string }[] = [
    { label: 'সকল স্ট্যাটাস', value: 'all' },
    { label: 'অপেক্ষমান (Pending)', value: 'pending' },
    { label: 'চলমান (In Progress)', value: 'in_progress' },
    { label: 'সম্পন্ন (Completed)', value: 'completed' },
  ];

  const priorityOptions: { label: string; value: string }[] = [
    { label: 'সকল প্রায়োরিটি', value: 'all' },
    { label: 'জরুরি (High)', value: 'high' },
    { label: 'মাঝারি (Medium)', value: 'medium' },
    { label: 'সাধারণ (Low)', value: 'low' },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-xs mb-6">
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* সার্চ বার */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="টাস্কের শিরোনাম বা বিবরণ দিয়ে সার্চ করুন..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-800 transition"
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

        {/* ফিল্টার কন্ট্রোলস ও অ্যাড বাটন */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
          {/* স্ট্যাটাস ফিল্টার */}
          <div className="relative flex-1 sm:flex-none">
            <select
              value={status}
              onChange={(e) => onStatusChange(e.target.value)}
              aria-label="স্ট্যাটাস ফিল্টার"
              className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* প্রায়োরিটি ফিল্টার */}
          <div className="relative flex-1 sm:flex-none">
            <select
              value={priority}
              onChange={(e) => onPriorityChange(e.target.value)}
              aria-label="প্রায়োরিটি ফিল্টার"
              className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              {priorityOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* নতুন টাস্ক বাটন */}
          <button
            onClick={onOpenCreateModal}
            className="w-full sm:w-auto px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-medium text-sm rounded-xl transition shadow-sm hover:shadow flex items-center justify-center gap-1.5 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>নতুন টাস্ক</span>
          </button>
        </div>
      </div>
    </div>
  );
}
