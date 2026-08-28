'use client';

/**
 * Dashboard Page (টাস্ক ম্যানেজমেন্ট ড্যাশবোর্ড)
 * ---------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই মূল পেইজটিতে ব্যবহারকারী তার সকল টাস্কের পরিসংখ্যান (Stats) দেখতে পাবে,
 * নতুন টাস্ক যোগ করতে পারবে, বিদ্যমান টাস্ক সার্চ/ফিল্টার/এডিট/ডিলিট করতে পারবে।
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import TaskCard from '@/components/TaskCard';
import TaskModal from '@/components/TaskModal';
import TaskFilter from '@/components/TaskFilter';
import { Task, TaskInput, TaskStats } from '@/types';
import {
  CheckSquare,
  Clock,
  CheckCircle2,
  Circle,
  Plus,
  AlertCircle,
  FolderOpen,
  Loader2,
  FileText,
} from 'lucide-react';
import { exportAllTasksToPDF } from '@/lib/exportUtils';

export default function DashboardPage() {
  const { data: session, status: authStatus } = useSession();
  const router = useRouter();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<TaskStats>({
    total: 0,
    pending: 0,
    in_progress: 0,
    completed: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // নোটিফিকেশন প্রদর্শন ও স্বয়ংক্রিয়ভাবে মুছে ফেলা
  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // অথেনটিকেশন রিডাইরেক্ট গার্ড
  useEffect(() => {
    if (authStatus === 'unauthenticated') {
      router.push('/login');
    }
  }, [authStatus, router]);

  // টাস্ক ডাটা লোড করার ফাংশন
  const fetchTasks = useCallback(async () => {
    if (authStatus !== 'authenticated') return;

    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (priorityFilter !== 'all') params.append('priority', priorityFilter);
      if (search.trim()) params.append('search', search.trim());

      const res = await fetch(`/api/tasks?${params.toString()}`);
      if (!res.ok) {
        throw new Error('টাস্ক লোড করতে সমস্যা হয়েছে।');
      }

      const data = await res.json();
      setTasks(data.tasks || []);
      if (data.stats) {
        setStats(data.stats);
      }
    } catch (err: any) {
      console.error(err);
      showNotification(err.message || 'টাস্ক ফেচ করতে সমস্যা হয়েছে।', 'error');
    } finally {
      setLoading(false);
    }
  }, [authStatus, statusFilter, priorityFilter, search]);

  // ফিল্টার বা সার্চ পরিবর্তনে টাস্ক লোড
  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchTasks();
    }, 250); // ছোট ডিবউন্স

    return () => clearTimeout(timeout);
  }, [fetchTasks]);

  // নতুন টাস্ক তৈরি বা আপডেট হ্যান্ডলার
  const handleSaveTask = async (data: TaskInput, taskId?: number) => {
    try {
      const url = taskId ? `/api/tasks/${taskId}` : '/api/tasks';
      const method = taskId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const resData = await res.json();
      if (!res.ok) {
        throw new Error(resData.error || 'টাস্ক সংরক্ষণ করতে ব্যর্থ হয়েছে।');
      }

      showNotification(taskId ? 'টাস্ক সফলভাবে আপডেট হয়েছে!' : 'নতুন টাস্ক সফলভাবে যুক্ত হয়েছে!');
      fetchTasks();
    } catch (err: any) {
      throw err;
    }
  };

  // স্ট্যাটাস দ্রুত টগল (Complete / Re-open)
  const handleToggleStatus = async (task: Task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        throw new Error('স্ট্যাটাস পরিবর্তন ব্যর্থ হয়েছে।');
      }

      showNotification(
        newStatus === 'completed' ? 'টাস্ক সম্পন্ন হয়েছে!' : 'টাস্ক পুনরায় ওপেন করা হয়েছে!'
      );
      fetchTasks();
    } catch (err: any) {
      showNotification(err.message, 'error');
    }
  };

  // টাস্ক মুছে ফেলা (Delete)
  const handleDeleteTask = async (id: number) => {
    if (!window.confirm('আপনি কি নিশ্চিত যে এই টাস্কটি মুছে ফেলতে চান?')) {
      return;
    }

    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        throw new Error('টাস্ক মুছতে সমস্যা হয়েছে।');
      }

      showNotification('টাস্ক সফলভাবে মুছে ফেলা হয়েছে!');
      fetchTasks();
    } catch (err: any) {
      showNotification(err.message, 'error');
    }
  };

  // এডিট মোডাল ওপেন
  const handleOpenEditModal = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  // নতুন তৈরি মোডাল ওপেন
  const handleOpenCreateModal = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  if (authStatus === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">লোডিং হচ্ছে...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar onOpenCreateModal={handleOpenCreateModal} />

      {/* ভাসমান নোটিফিকেশন বার */}
      {notification && (
        <div className="fixed top-20 right-6 z-50 animate-bounce">
          <div
            className={`px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-sm font-medium border ${
              notification.type === 'success'
                ? 'bg-emerald-600 text-white border-emerald-700'
                : 'bg-red-600 text-white border-red-700'
            }`}
          >
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : (
              <AlertCircle className="w-5 h-5" />
            )}
            <span>{notification.message}</span>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* ওয়েলকাম ব্যানার ও পরিচিতি */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              হ্যালো, {session?.user?.name || 'ব্যবহারকারী'}! 👋
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1">
              আজকের নির্ধারিত কাজগুলো সম্পন্ন করে নিজেকে এক ধাপ এগিয়ে রাখুন।
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {tasks.length > 0 && (
              <button
                onClick={() => exportAllTasksToPDF(tasks)}
                className="px-4 py-2.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-medium text-sm rounded-xl transition shadow-xs flex items-center gap-2"
                title="সকল টাস্কের PDF সারাংশ ডাউনলোড করুন"
              >
                <FileText className="w-4 h-4 text-red-500" />
                <span>PDF রিপোর্ট</span>
              </button>
            )}
            <button
              onClick={handleOpenCreateModal}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-medium text-sm rounded-xl transition shadow-md shadow-indigo-200 dark:shadow-none flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>নতুন টাস্ক তৈরি করুন</span>
            </button>
          </div>
        </div>

        {/* পরিসংখ্যান কার্ডস (Statistics Cards) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
          {/* সর্বমোট টাস্ক */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-4">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-xl">
              <CheckSquare className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">সর্বমোট টাস্ক</p>
              <h4 className="text-2xl font-bold text-slate-900 dark:text-white">{stats.total}</h4>
            </div>
          </div>

          {/* অপেক্ষমান (Pending) */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-4">
            <div className="p-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl">
              <Circle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">অপেক্ষমান (Pending)</p>
              <h4 className="text-2xl font-bold text-slate-900 dark:text-white">{stats.pending}</h4>
            </div>
          </div>

          {/* চলমান (In Progress) */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-4">
            <div className="p-3 bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 rounded-xl">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">চলমান (In Progress)</p>
              <h4 className="text-2xl font-bold text-slate-900 dark:text-white">{stats.in_progress}</h4>
            </div>
          </div>

          {/* সম্পন্ন (Completed) */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-4">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">সম্পন্ন (Completed)</p>
              <h4 className="text-2xl font-bold text-slate-900 dark:text-white">{stats.completed}</h4>
            </div>
          </div>
        </div>

        {/* সার্চ ও ফিল্টার বার */}
        <TaskFilter
          search={search}
          onSearchChange={setSearch}
          status={statusFilter}
          onStatusChange={setStatusFilter}
          priority={priorityFilter}
          onPriorityChange={setPriorityFilter}
          onOpenCreateModal={handleOpenCreateModal}
        />

        {/* টাস্ক তালিকা গ্রিড */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-3" />
            <p className="text-sm text-slate-500 dark:text-slate-400">টাস্কসমূহ লোড হচ্ছে...</p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 border border-slate-200 dark:border-slate-800 text-center max-w-lg mx-auto my-6">
            <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-3xl flex items-center justify-center mx-auto mb-4">
              <FolderOpen className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">কোনো টাস্ক পাওয়া যায়নি!</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
              {search || statusFilter !== 'all' || priorityFilter !== 'all'
                ? 'আপনার সার্চ বা ফিল্টারের সাথে মিলে এমন কোনো টাস্ক নেই।'
                : 'আপনার তালিকায় এখনও কোনো টাস্ক যুক্ত করা হয়নি। শুরু করতে প্রথম টাস্কটি তৈরি করুন!'}
            </p>
            <button
              onClick={handleOpenCreateModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-xl transition shadow-md shadow-indigo-200 dark:shadow-none"
            >
              <Plus className="w-4 h-4" />
              <span>প্রথম টাস্ক যোগ করুন</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={handleOpenEditModal}
                onDelete={handleDeleteTask}
                onToggleStatus={handleToggleStatus}
              />
            ))}
          </div>
        )}
      </main>

      {/* টাস্ক তৈরি ও এডিট মোডাল */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
        taskToEdit={editingTask}
      />
    </div>
  );
}
