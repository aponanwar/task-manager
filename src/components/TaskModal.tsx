'use client';

/**
 * TaskModal Component (টাস্ক তৈরি ও এডিট করার পপআপ মোডাল)
 * --------------------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই কম্পোনেন্টটি ব্যবহার করে ইউজার নতুন টাস্ক যোগ করতে পারবে অথবা পূর্বে
 * তৈরি করা কোনো টাস্কের বিবরণ, স্ট্যাটাস, প্রায়োরিটি ও তারিখ আপডেট করতে পারবে।
 */

import React, { useState, useEffect } from 'react';
import { Task, TaskInput, TaskPriority, TaskStatus } from '@/types';
import { X, Calendar, AlertCircle } from 'lucide-react';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: TaskInput, taskId?: number) => Promise<void>;
  taskToEdit?: Task | null;
}

export default function TaskModal({ isOpen, onClose, onSubmit, taskToEdit }: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('pending');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // এডিট মোডে থাকলে পূর্বের ডাটা সেট করা
  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title);
      setDescription(taskToEdit.description || '');
      setStatus(taskToEdit.status);
      setPriority(taskToEdit.priority);
      setDueDate(taskToEdit.due_date || '');
    } else {
      // নতুন টাস্কের জন্য রিসেট
      setTitle('');
      setDescription('');
      setStatus('pending');
      setPriority('medium');
      setDueDate('');
    }
    setError('');
  }, [taskToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('অনুগ্রহ করে টাস্কের শিরোনাম প্রদান করুন।');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await onSubmit(
        {
          title: title.trim(),
          description: description.trim() || undefined,
          status,
          priority,
          due_date: dueDate || null,
        },
        taskToEdit ? taskToEdit.id : undefined
      );
      onClose();
    } catch (err: any) {
      setError(err.message || 'একটি ত্রুটি ঘটেছে। আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden transform transition-all">
        {/* হেডার */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {taskToEdit ? 'টাস্ক সম্পাদনা করুন (Edit Task)' : 'নতুন টাস্ক যোগ করুন (New Task)'}
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ফর্ম বডি */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 p-3 text-sm text-red-700 bg-red-50 dark:bg-red-950/50 dark:text-red-300 rounded-lg border border-red-200 dark:border-red-900">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* টাস্কের শিরোনাম */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              টাস্কের শিরোনাম (Title) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="যেমন: PostgreSQL ব্যাকআপ তৈরি করা"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-800 transition text-sm"
            />
          </div>

          {/* টাস্কের বিবরণ */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              বিস্তারিত বিবরণ (Description)
            </label>
            <textarea
              rows={3}
              placeholder="টাস্কের বিস্তারিত নোট বা প্রয়োজনীয় নির্দেশিকা লিখুন..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-800 transition text-sm resize-none"
            />
          </div>

          {/* প্রায়োরিটি ও স্ট্যাটাস গ্রিড */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* প্রায়োরিটি */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                অগ্রাধিকার (Priority)
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-sm"
              >
                <option value="low">সাধারণ (Low)</option>
                <option value="medium">মাঝারি (Medium)</option>
                <option value="high">জরুরি (High)</option>
              </select>
            </div>

            {/* স্ট্যাটাস */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                অবস্থা (Status)
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-sm"
              >
                <option value="pending">অপেক্ষমান (Pending)</option>
                <option value="in_progress">চলমান (In Progress)</option>
                <option value="completed">সম্পন্ন (Completed)</option>
              </select>
            </div>
          </div>

          {/* ডিউ ডেট */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-slate-500" />
              <span>শেষ করার তারিখ (Due Date)</span>
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-sm"
            />
          </div>

          {/* অ্যাকশন বাটনসমূহ */}
          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl transition shadow-md shadow-indigo-200 dark:shadow-none disabled:opacity-50 flex items-center gap-2"
            >
              {loading && (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              )}
              <span>{taskToEdit ? 'আপডেট করুন' : 'সংরক্ষণ করুন'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
