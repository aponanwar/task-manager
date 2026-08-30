'use client';

/**
 * Dashboard Page (টাস্ক ম্যানেজমেন্ট ও কোলাবোরেশন ড্যাশবোর্ড - i18n Edition)
 * -------------------------------------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই মূল পেইজটিতে সকল ইউজারের আপলোড করা টাস্ক দেখা যায় (Community Feed),
 * আপলোডারের নাম ও ট্রেস প্রদর্শিত হয়, নিজের বা অ্যাসাইন করা টাস্কে ফিল্টার করা যায়,
 * এবং টিম মেম্বারদের সাথে ডিসকাশন ও কমেন্ট করা যায়।
 * ভাষা পরিবর্তনের ওপর ভিত্তি করে সম্পূর্ণ একক ভাষায় ইন্টারফেস প্রদর্শিত হয়।
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import Navbar from '@/components/Navbar';
import TaskCard from '@/components/TaskCard';
import TaskModal from '@/components/TaskModal';
import TaskDetailsModal from '@/components/TaskDetailsModal';
import TaskFilter from '@/components/TaskFilter';
import { Task, TaskInput, TaskStats } from '@/types';
import { exportAllTasksToPDF } from '@/lib/exportUtils';
import { useLanguage } from '@/components/LanguageProvider';
import {
  CheckSquare,
  CheckCircle2,
  Plus,
  AlertCircle,
  FolderOpen,
  Loader2,
  FileText,
  Users,
  UserCheck,
} from 'lucide-react';

export default function DashboardPage() {
  const { data: session, status: authStatus } = useSession();
  const router = useRouter();
  const { t } = useLanguage();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<TaskStats>({
    total: 0,
    pending: 0,
    in_progress: 0,
    in_review: 0,
    completed: 0,
    myTasks: 0,
    assignedToMe: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [stationFilter, setStationFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [activeTab, setActiveTab] = useState<'all' | 'my' | 'assigned'>('all');

  // মোডাল স্টেট
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [detailsTask, setDetailsTask] = useState<Task | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  // নোটিফিকেশন টোস্ট
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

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

  // Axios ব্যবহার করে টাস্ক ও পরিসংখ্যান ফেচ করা
  const fetchTasks = useCallback(async () => {
    if (authStatus !== 'authenticated') return;

    try {
      setLoading(true);
      const params: Record<string, string> = {
        filter: activeTab,
        sortBy,
      };
      if (statusFilter !== 'all') params.status = statusFilter;
      if (priorityFilter !== 'all') params.priority = priorityFilter;
      if (stationFilter !== 'all') params.station = stationFilter;
      if (search.trim()) params.search = search.trim();

      const response = await api.get('/api/tasks', { params });
      setTasks(response.data.tasks || []);
      if (response.data.stats) {
        setStats(response.data.stats);
      }
    } catch (err: any) {
      console.error(err);
      showNotification(err.message || 'Error fetching tasks', 'error');
    } finally {
      setLoading(false);
    }
  }, [authStatus, activeTab, statusFilter, priorityFilter, stationFilter, sortBy, search]);

  // ফিল্টার বা সার্চ পরিবর্তনে ফেচ
  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchTasks();
    }, 250);

    return () => clearTimeout(timeout);
  }, [fetchTasks]);

  // নতুন টাস্ক তৈরি বা আপডেট হ্যান্ডলার (Axios)
  const handleSaveTask = async (data: TaskInput, taskId?: string) => {
    try {
      if (taskId) {
        await api.put(`/api/tasks/${taskId}`, data);
        showNotification('Task updated successfully!');
      } else {
        await api.post('/api/tasks', data);
        showNotification('New task created successfully!');
      }
      fetchTasks();
    } catch (err: any) {
      throw err;
    }
  };

  // স্ট্যাটাস টগল (PATCH with Axios)
  const handleToggleStatus = async (task: Task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    const taskId = task._id || task.id;
    try {
      await api.patch(`/api/tasks/${taskId}`, { status: newStatus });
      showNotification(
        newStatus === 'completed' ? 'Task completed!' : 'Task reopened!'
      );
      fetchTasks();
    } catch (err: any) {
      showNotification(err.message, 'error');
    }
  };

  // টাস্ক মুছে ফেলা (DELETE with Axios)
  const handleDeleteTask = async (id: string) => {
    if (!window.confirm(t('delete_confirm'))) {
      return;
    }

    try {
      await api.delete(`/api/tasks/${id}`);
      showNotification('Task deleted successfully!');
      fetchTasks();
    } catch (err: any) {
      showNotification(err.message, 'error');
    }
  };

  // বিস্তারিত দেখার হ্যান্ডলার
  const handleViewDetails = (task: Task) => {
    setDetailsTask(task);
    setIsDetailsOpen(true);
  };

  // কমেন্ট যোগ হওয়ার পর টাস্ক রিফ্রেশ
  const handleCommentAdded = async () => {
    if (!detailsTask) return;
    const taskId = detailsTask._id || detailsTask.id;
    try {
      const res = await api.get(`/api/tasks/${taskId}`);
      if (res.data.task) {
        setDetailsTask(res.data.task);
      }
      fetchTasks();
    } catch (e) {
      console.error(e);
    }
  };

  if (authStatus === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-950 transition-colors">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{t('loading')}</p>
        </div>
      </div>
    );
  }

  const userRole = session?.user?.role || 'member';
  const canCreateTask = userRole !== 'viewer';

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 transition-colors">
      <Navbar onOpenCreateModal={() => { setEditingTask(null); setIsModalOpen(true); }} />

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
        {/* ওয়েলকাম ব্যানার */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {t('hello')}, {session?.user?.name || t('guest_user')}! 👋
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1">
              {t('welcome_sub')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {tasks.length > 0 && (
              <button
                onClick={() => exportAllTasksToPDF(tasks)}
                className="px-4 py-2.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-medium text-xs rounded-xl transition shadow-xs flex items-center gap-2 cursor-pointer"
                title="Download Summary Report"
              >
                <FileText className="w-4 h-4 text-red-500" />
                <span>{t('pdf_report')}</span>
              </button>
            )}

            {canCreateTask && (
              <button
                onClick={() => {
                  setEditingTask(null);
                  setIsModalOpen(true);
                }}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-medium text-xs rounded-xl transition shadow-md shadow-indigo-200 dark:shadow-none flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{t('create_task_btn')}</span>
              </button>
            )}
          </div>
        </div>

        {/* পরিসংখ্যান ওভারভিউ */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
          {/* সর্বমোট টাস্ক */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-4">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-2xl">
              <CheckSquare className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{t('stats_total')}</p>
              <h4 className="text-2xl font-bold text-slate-900 dark:text-white">{stats.total}</h4>
            </div>
          </div>

          {/* আমার তৈরি */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-4">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-2xl">
              <UserCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{t('stats_my_tasks')}</p>
              <h4 className="text-2xl font-bold text-slate-900 dark:text-white">{stats.myTasks}</h4>
            </div>
          </div>

          {/* আমাকে নির্ধারিত */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-4">
            <div className="p-3 bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 rounded-2xl">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{t('stats_assigned')}</p>
              <h4 className="text-2xl font-bold text-slate-900 dark:text-white">{stats.assignedToMe}</h4>
            </div>
          </div>

          {/* সম্পন্ন */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-4">
            <div className="p-3 bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 rounded-2xl">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{t('stats_completed')}</p>
              <h4 className="text-2xl font-bold text-slate-900 dark:text-white">{stats.completed}</h4>
            </div>
          </div>
        </div>

        {/* ফিল্টার ও সার্চ বার */}
        <TaskFilter
          search={search}
          onSearchChange={setSearch}
          status={statusFilter}
          onStatusChange={setStatusFilter}
          priority={priorityFilter}
          onPriorityChange={setPriorityFilter}
          station={stationFilter}
          onStationChange={setStationFilter}
          sortBy={sortBy}
          onSortChange={setSortBy}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onOpenCreateModal={() => {
            setEditingTask(null);
            setIsModalOpen(true);
          }}
          canCreateTask={canCreateTask}
        />

        {/* টাস্ক তালিকা গ্রিড */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-3" />
            <p className="text-xs text-slate-500 dark:text-slate-400">{t('loading')}</p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 border border-slate-200 dark:border-slate-800 text-center max-w-lg mx-auto my-6">
            <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-3xl flex items-center justify-center mx-auto mb-4">
              <FolderOpen className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">{t('no_tasks_title')}</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mb-6">
              {search || statusFilter !== 'all' || priorityFilter !== 'all' || stationFilter !== 'all' || activeTab !== 'all'
                ? t('no_tasks_filtered')
                : t('no_tasks_empty')}
            </p>
            {canCreateTask && (
              <button
                onClick={() => {
                  setEditingTask(null);
                  setIsModalOpen(true);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-xl transition shadow-md shadow-indigo-200 dark:shadow-none cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{t('create_task_btn')}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tasks.map((task) => (
              <TaskCard
                key={task._id || task.id}
                task={task}
                currentUserId={session?.user?.id}
                currentUserRole={session?.user?.role}
                onEdit={(t) => {
                  setEditingTask(t);
                  setIsModalOpen(true);
                }}
                onDelete={handleDeleteTask}
                onToggleStatus={handleToggleStatus}
                onViewDetails={handleViewDetails}
              />
            ))}
          </div>
        )}
      </main>

      {/* তৈরি ও এডিট মোডাল */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
        taskToEdit={editingTask}
      />

      {/* বিস্তারিত ও টিম ডিসকাশন মোডাল */}
      <TaskDetailsModal
        isOpen={isDetailsOpen}
        onClose={() => {
          setIsDetailsOpen(false);
          setDetailsTask(null);
        }}
        task={detailsTask}
        onCommentAdded={handleCommentAdded}
        currentUserId={session?.user?.id}
      />
    </div>
  );
}
