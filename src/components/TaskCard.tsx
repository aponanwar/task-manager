'use client';

/**
 * TaskCard Component (একক টাস্ক কার্ড - i18n & RBAC)
 * ----------------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই কার্ডটিতে প্রতিটি টাস্কের শিরোনাম, বিবরণ, আপলোডারের ট্রেস,
 * অ্যাসাইনিদের তালিকা, অগ্রাধিকার ও স্ট্যাটাস প্রদর্শিত হয়।
 * ব্যবহারকারীর নির্বাচিত ভাষা অনুযায়ী পরিষ্কার একক ভাষায় সব প্রদর্শিত হয়।
 */

import React, { useState, useRef, useEffect } from 'react';
import { Task, TaskPriority, TaskStatus } from '@/types';
import {
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Edit2,
  Trash2,
  AlertCircle,
  Printer,
  FileText,
  FileType,
  ChevronDown,
  Download,
  Users,
  MessageSquare,
  Flame,
  FileSearch,
  TrainFront,
} from 'lucide-react';
import { exportTaskToPDF, exportTaskToDOCX, printTask } from '@/lib/exportUtils';
import { useLanguage } from './LanguageProvider';
import { getStationName } from '@/lib/stations';

interface TaskCardProps {
  task: Task;
  currentUserId?: string;
  currentUserRole?: string;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (task: Task) => void;
  onViewDetails: (task: Task) => void;
}

export default function TaskCard({
  task,
  currentUserId,
  currentUserRole,
  onEdit,
  onDelete,
  onToggleStatus,
  onViewDetails,
}: TaskCardProps) {
  const { t, language } = useLanguage();
  const [showExportMenu, setShowExportMenu] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // প্রায়োরিটি ব্যাজ
  const getPriorityBadge = (priority: TaskPriority) => {
    switch (priority) {
      case 'urgent':
        return {
          label: t('priority_urgent'),
          className: 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900',
          icon: Flame,
        };
      case 'high':
        return {
          label: t('priority_high'),
          className: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-900',
          icon: AlertCircle,
        };
      case 'medium':
        return {
          label: t('priority_medium'),
          className: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900',
          icon: Clock,
        };
      case 'low':
      default:
        return {
          label: t('priority_low'),
          className: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900',
          icon: Circle,
        };
    }
  };

  // স্ট্যাটাস ব্যাজ
  const getStatusBadge = (status: TaskStatus) => {
    switch (status) {
      case 'completed':
        return {
          label: t('status_completed'),
          className: 'bg-green-100 text-green-800 dark:bg-green-950/60 dark:text-green-300',
          icon: CheckCircle2,
        };
      case 'in_review':
        return {
          label: t('status_in_review'),
          className: 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300',
          icon: FileSearch,
        };
      case 'in_progress':
        return {
          label: t('status_in_progress'),
          className: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300',
          icon: Clock,
        };
      case 'pending':
      default:
        return {
          label: t('status_pending'),
          className: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300',
          icon: Circle,
        };
    }
  };

  const priorityInfo = getPriorityBadge(task.priority);
  const statusInfo = getStatusBadge(task.status);
  const StatusIcon = statusInfo.icon;
  const PriorityIcon = priorityInfo.icon;
  const isCompleted = task.status === 'completed';

  const taskId = (task._id || task.id || '') as string;
  const isOwner = currentUserId && task.userId && task.userId.toString() === currentUserId;
  const isAdmin = currentUserRole === 'admin';
  const isAssignee =
    currentUserId &&
    task.assignees &&
    task.assignees.some((a) => a.userId && a.userId.toString() === currentUserId);

  const canEdit = isAdmin || isOwner || isAssignee;
  const canDelete = isAdmin || isOwner;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowExportMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isOverdue =
    task.dueDate &&
    !isCompleted &&
    new Date(task.dueDate).setHours(0, 0, 0, 0) < new Date().setHours(0, 0, 0, 0);

  return (
    <div
      className={`group rounded-2xl border transition-all duration-300 p-5 sm:p-6 shadow-md hover:shadow-xl hover:-translate-y-0.5 ${
        isCompleted
          ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-900/60 shadow-emerald-100/50 dark:shadow-emerald-950/20 hover:border-emerald-300 dark:hover:border-emerald-800'
          : isOverdue
          ? 'bg-white dark:bg-slate-900 border-red-300 dark:border-red-900/60 shadow-rose-100/50 dark:shadow-slate-950/50 hover:shadow-rose-100/70 hover:border-red-400'
          : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 shadow-slate-200/70 hover:shadow-indigo-100/60 dark:shadow-slate-950/50 dark:hover:shadow-indigo-950/40 hover:border-indigo-300 dark:hover:border-indigo-800'
      }`}
    >
      {/* কার্ড হেডার */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1">
          {/* স্ট্যাটাস পরিবর্তন চেকবক্স */}
          <button
            onClick={() => onToggleStatus(task)}
            disabled={!canEdit}
            className="mt-0.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition shrink-0 disabled:opacity-50 cursor-pointer"
            title={canEdit ? (isCompleted ? t('reopen_task') : t('mark_completed')) : t('only_owner_admin_edit')}
          >
            {isCompleted ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-100 dark:fill-emerald-900/80" />
            ) : (
              <Circle className="w-5 h-5 text-slate-400 hover:text-indigo-600" />
            )}
          </button>

          <div className="flex-1 cursor-pointer" onClick={() => onViewDetails(task)}>
            <h3
              className={`text-base font-semibold transition ${
                isCompleted
                  ? 'line-through text-slate-500 dark:text-emerald-300/70'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {task.title}
            </h3>

            {task.description && (
              <p
                className={`mt-1.5 text-sm line-clamp-2 whitespace-pre-line ${
                  isCompleted ? 'text-slate-400 dark:text-slate-500' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {task.description}
              </p>
            )}
          </div>
        </div>

        {/* ডানদিকের অ্যাকশনসমূহ */}
        <div className="flex items-center gap-1 shrink-0">
          {/* বিস্তারিত ও আলোচনা বাটন */}
          <button
            onClick={() => onViewDetails(task)}
            title={t('details_and_discussion')}
            className="p-1.5 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition relative cursor-pointer"
          >
            <MessageSquare className="w-4 h-4" />
            {task.comments && task.comments.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-indigo-600 text-white rounded-full text-[9px] font-bold flex items-center justify-center">
                {task.comments.length}
              </span>
            )}
          </button>

          {/* প্রিন্ট ও এক্সপোর্ট মেনু */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              title={t('print_view')}
              className="p-1.5 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition flex items-center gap-0.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <ChevronDown className="w-3 h-3" />
            </button>

            {showExportMenu && (
              <div className="absolute right-0 mt-1 w-48 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-1.5 z-40 text-xs">
                <button
                  onClick={() => {
                    setShowExportMenu(false);
                    printTask(task);
                  }}
                  className="w-full text-left px-3.5 py-2 hover:bg-indigo-50 dark:hover:bg-slate-700 flex items-center gap-2 text-slate-700 dark:text-slate-200 transition cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>{t('print_view')}</span>
                </button>

                <button
                  onClick={() => {
                    setShowExportMenu(false);
                    exportTaskToPDF(task);
                  }}
                  className="w-full text-left px-3.5 py-2 hover:bg-indigo-50 dark:hover:bg-slate-700 flex items-center gap-2 text-slate-700 dark:text-slate-200 transition cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-red-500" />
                  <span>{t('download_pdf')}</span>
                </button>

                <button
                  onClick={() => {
                    setShowExportMenu(false);
                    exportTaskToDOCX(task);
                  }}
                  className="w-full text-left px-3.5 py-2 hover:bg-indigo-50 dark:hover:bg-slate-700 flex items-center gap-2 text-slate-700 dark:text-slate-200 transition cursor-pointer"
                >
                  <FileType className="w-4 h-4 text-blue-600" />
                  <span>{t('download_docx')}</span>
                </button>
              </div>
            )}
          </div>

          {/* এডিট বাটন */}
          {canEdit && (
            <button
              onClick={() => onEdit(task)}
              title={t('edit')}
              className="p-1.5 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition cursor-pointer"
            >
              <Edit2 className="w-4 h-4" />
            </button>
          )}

          {/* ডিলিট বাটন */}
          {canDelete && (
            <button
              onClick={() => onDelete(taskId)}
              title={t('delete')}
              className="p-1.5 text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* টাস্ক ছবি (Task Card Image) */}
      {task.imageUrl && (
        <div
          onClick={() => onViewDetails(task)}
          className="mt-3.5 relative rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800/80 cursor-pointer group/img"
        >
          <img
            src={task.imageUrl}
            alt={task.title}
            className="w-full h-44 object-cover group-hover/img:scale-102 transition-transform duration-300"
            loading="lazy"
            onError={(e) => {
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
        </div>
      )}

      {/* আপলোডার ট্রেস */}
      <div className="mt-3.5 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span className="font-medium text-slate-400 dark:text-slate-500">{t('uploaded_by')}</span>
        <span className="font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
          {task.uploaderName}
        </span>
        {isOwner && (
          <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold">({t('you')})</span>
        )}
      </div>

      {/* অ্যাসাইনিদের তালিকা */}
      {task.assignees && task.assignees.length > 0 && (
        <div className="mt-2 flex items-center gap-1.5 flex-wrap">
          <Users className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span className="text-[11px] text-slate-400 dark:text-slate-500">{t('assigned_team')}</span>
          {task.assignees.map((assignee, idx) => (
            <span
              key={idx}
              className="text-[11px] font-semibold px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 rounded-md border border-indigo-100 dark:border-indigo-900"
            >
              {assignee.name}
            </span>
          ))}
        </div>
      )}

      {/* নিচের মেটাডাটা ও ব্যাজসমূহ */}
      <div
        className={`mt-4 pt-3 border-t flex flex-wrap items-center justify-between gap-2 ${
          isCompleted
            ? 'border-emerald-200/70 dark:border-emerald-900/40'
            : 'border-slate-100 dark:border-slate-800/80'
        }`}
      >
        <div className="flex flex-wrap items-center gap-2">
          {/* মেট্রোরেল স্টেশন ব্যাজ */}
          {task.station && (
            <span
              className="inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-md border gap-1 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/80 shadow-xs"
              title={t('station_badge')}
            >
              <TrainFront className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              <span>{getStationName(task.station, language)}</span>
            </span>
          )}

          {/* প্রায়োরিটি */}
          <span
            className={`inline-flex items-center text-xs font-medium px-2.5 py-1 rounded-md border gap-1 ${priorityInfo.className}`}
          >
            <PriorityIcon className="w-3 h-3" />
            {priorityInfo.label}
          </span>

          {/* স্ট্যাটাস */}
          <span
            className={`inline-flex items-center text-xs font-medium px-2.5 py-1 rounded-md gap-1 ${statusInfo.className}`}
          >
            <StatusIcon className="w-3.5 h-3.5" />
            {statusInfo.label}
          </span>
        </div>

        {/* শেষ করার তারিখ */}
        {task.dueDate && (
          <div
            className={`inline-flex items-center text-xs font-medium gap-1.5 px-2 py-1 rounded-md ${
              isOverdue
                ? 'text-red-700 bg-red-50 dark:text-red-300 dark:bg-red-950/40'
                : 'text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60'
            }`}
          >
            {isOverdue ? <AlertCircle className="w-3.5 h-3.5 text-red-500" /> : <Calendar className="w-3.5 h-3.5" />}
            <span>{task.dueDate}</span>
            {isOverdue && <span className="font-semibold">({t('overdue')})</span>}
          </div>
        )}
      </div>
    </div>
  );
}
