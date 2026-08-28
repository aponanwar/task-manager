'use client';

/**
 * TaskCard Component (একক টাস্ক কার্ড)
 * ------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই কম্পোনেন্টটি প্রতিটি টাস্কের বিস্তারিত দেখায় এবং এখান থেকে:
 * - টাস্ক এডিট ও ডিলিট করা যায়
 * - স্ট্যাটাস সম্পন্ন/অপেক্ষমান করা যায়
 * - সরাসরি প্রিন্ট (Print) করা যায়
 * - PDF ফরম্যাটে ডাউনলোড করা যায়
 * - Microsoft Word (.docx) ডকুমেন্ট ফরম্যাটে ডাউনলোড করা যায়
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
} from 'lucide-react';
import { exportTaskToPDF, exportTaskToDOCX, printTask } from '@/lib/exportUtils';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: number) => void;
  onToggleStatus: (task: Task) => void;
}

// প্রায়োরিটি ব্যাজ স্টাইল হেল্পার
const getPriorityBadge = (priority: TaskPriority) => {
  switch (priority) {
    case 'high':
      return {
        label: 'জরুরি (High)',
        className: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-900',
      };
    case 'medium':
      return {
        label: 'মাঝারি (Medium)',
        className: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900',
      };
    case 'low':
    default:
      return {
        label: 'সাধারণ (Low)',
        className: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900',
      };
  }
};

// স্ট্যাটাস ব্যাজ স্টাইল হেল্পার
const getStatusBadge = (status: TaskStatus) => {
  switch (status) {
    case 'completed':
      return {
        label: 'সম্পন্ন',
        className: 'bg-green-100 text-green-800 dark:bg-green-950/60 dark:text-green-300',
        icon: CheckCircle2,
      };
    case 'in_progress':
      return {
        label: 'চলমান',
        className: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300',
        icon: Clock,
      };
    case 'pending':
    default:
      return {
        label: 'অপেক্ষমান',
        className: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300',
        icon: Circle,
      };
  }
};

export default function TaskCard({ task, onEdit, onDelete, onToggleStatus }: TaskCardProps) {
  const [showExportMenu, setShowExportMenu] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const priorityInfo = getPriorityBadge(task.priority);
  const statusInfo = getStatusBadge(task.status);
  const StatusIcon = statusInfo.icon;
  const isCompleted = task.status === 'completed';

  // বাইরে ক্লিক করলে ড্রপডাউন বন্ধ হওয়া
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowExportMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // ডিউ ডেট অতীত হয়ে গেছে কি না চেক
  const isOverdue =
    task.due_date &&
    !isCompleted &&
    new Date(task.due_date).setHours(0, 0, 0, 0) < new Date().setHours(0, 0, 0, 0);

  return (
    <div
      className={`group bg-white dark:bg-slate-900 rounded-2xl border transition-all duration-200 p-5 shadow-xs hover:shadow-md ${
        isCompleted
          ? 'border-slate-200 dark:border-slate-800 opacity-80'
          : isOverdue
          ? 'border-red-300 dark:border-red-900/60'
          : 'border-slate-200 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-900'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        {/* চেকবক্স ও টাইটেল */}
        <div className="flex items-start gap-3 flex-1">
          <button
            onClick={() => onToggleStatus(task)}
            className="mt-0.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition shrink-0"
            title={isCompleted ? 'পুনরায় ওপেন করুন' : 'সম্পন্ন মার্ক করুন'}
          >
            {isCompleted ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-100 dark:fill-emerald-950" />
            ) : (
              <Circle className="w-5 h-5 text-slate-400 hover:text-indigo-600" />
            )}
          </button>

          <div className="flex-1">
            <h3
              className={`text-base font-semibold text-slate-900 dark:text-white transition ${
                isCompleted ? 'line-through text-slate-400 dark:text-slate-500' : ''
              }`}
            >
              {task.title}
            </h3>

            {task.description && (
              <p
                className={`mt-1.5 text-sm text-slate-600 dark:text-slate-400 line-clamp-3 whitespace-pre-line ${
                  isCompleted ? 'text-slate-400 dark:text-slate-600' : ''
                }`}
              >
                {task.description}
              </p>
            )}
          </div>
        </div>

        {/* অ্যাকশন বাটনসমূহ (Export, Edit & Delete) */}
        <div className="flex items-center gap-1 shrink-0">
          {/* প্রিন্ট ও এক্সপোর্ট ড্রপডাউন */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              title="প্রিন্ট ও এক্সপোর্ট অপশন"
              className="p-1.5 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition flex items-center gap-0.5"
            >
              <Download className="w-4 h-4" />
              <ChevronDown className="w-3 h-3" />
            </button>

            {showExportMenu && (
              <div className="absolute right-0 mt-1 w-48 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-1.5 z-40 text-xs">
                {/* প্রিন্ট বাটন */}
                <button
                  onClick={() => {
                    setShowExportMenu(false);
                    printTask(task);
                  }}
                  className="w-full text-left px-3.5 py-2 hover:bg-indigo-50 dark:hover:bg-slate-700 flex items-center gap-2 text-slate-700 dark:text-slate-200 transition"
                >
                  <Printer className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>প্রিন্ট করুন (Print View)</span>
                </button>

                {/* PDF ডাউনলোড */}
                <button
                  onClick={() => {
                    setShowExportMenu(false);
                    exportTaskToPDF(task);
                  }}
                  className="w-full text-left px-3.5 py-2 hover:bg-indigo-50 dark:hover:bg-slate-700 flex items-center gap-2 text-slate-700 dark:text-slate-200 transition"
                >
                  <FileText className="w-4 h-4 text-red-500" />
                  <span>PDF ফরম্যাট ডাউনলোড</span>
                </button>

                {/* DOCX ডকুমেন্ট ডাউনলোড */}
                <button
                  onClick={() => {
                    setShowExportMenu(false);
                    exportTaskToDOCX(task);
                  }}
                  className="w-full text-left px-3.5 py-2 hover:bg-indigo-50 dark:hover:bg-slate-700 flex items-center gap-2 text-slate-700 dark:text-slate-200 transition"
                >
                  <FileType className="w-4 h-4 text-blue-600" />
                  <span>Word DOCX ডাউনলোড</span>
                </button>
              </div>
            )}
          </div>

          {/* এডিট বাটন */}
          <button
            onClick={() => onEdit(task)}
            title="সম্পাদনা করুন"
            className="p-1.5 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
          >
            <Edit2 className="w-4 h-4" />
          </button>

          {/* ডিলিট বাটন */}
          <button
            onClick={() => onDelete(task.id)}
            title="মুছে ফেলুন"
            className="p-1.5 text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* নিচের মেটাডাটা ও ব্যাজসমূহ */}
      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {/* প্রায়োরিটি ব্যাজ */}
          <span
            className={`inline-flex items-center text-xs font-medium px-2.5 py-1 rounded-md border ${priorityInfo.className}`}
          >
            {priorityInfo.label}
          </span>

          {/* স্ট্যাটাস ব্যাজ */}
          <span
            className={`inline-flex items-center text-xs font-medium px-2.5 py-1 rounded-md gap-1 ${statusInfo.className}`}
          >
            <StatusIcon className="w-3.5 h-3.5" />
            {statusInfo.label}
          </span>
        </div>

        {/* ডিউ ডেট */}
        {task.due_date && (
          <div
            className={`inline-flex items-center text-xs font-medium gap-1.5 px-2 py-1 rounded-md ${
              isOverdue
                ? 'text-red-700 bg-red-50 dark:text-red-300 dark:bg-red-950/40'
                : 'text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60'
            }`}
          >
            {isOverdue ? <AlertCircle className="w-3.5 h-3.5 text-red-500" /> : <Calendar className="w-3.5 h-3.5" />}
            <span>{task.due_date}</span>
            {isOverdue && <span className="font-semibold">(সময় শেষ)</span>}
          </div>
        )}
      </div>
    </div>
  );
}
