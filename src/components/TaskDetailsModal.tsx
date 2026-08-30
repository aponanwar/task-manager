'use client';

/**
 * TaskDetailsModal Component (টাস্ক বিস্তারিত ও টিম ডিসকাশন মোডাল - i18n)
 * -----------------------------------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই কম্পোনেন্টটিতে যেকোনো টাস্কের সম্পূর্ণ বিবরণ, আপলোডারের তথ্য,
 * অ্যাসাইনিদের তালিকা এবং টিম মেম্বারদের কমেন্ট ও @মেনশন সম্বলিত লাইভ আলোচনা
 * পরিষ্কার একক ভাষায় প্রদর্শিত হয়।
 */

import React, { useState } from 'react';
import { Task } from '@/types';
import api from '@/lib/api';
import {
  X,
  Calendar,
  Users,
  MessageSquare,
  Send,
  Tag,
  AlertCircle,
  Clock,
  ExternalLink,
  TrainFront,
} from 'lucide-react';
import { useLanguage } from './LanguageProvider';
import { getStationName } from '@/lib/stations';

interface TaskDetailsModalProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  onCommentAdded: () => void;
  currentUserId?: string;
}

export default function TaskDetailsModal({
  task,
  isOpen,
  onClose,
  onCommentAdded,
}: TaskDetailsModalProps) {
  const { t, language } = useLanguage();
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !task) return null;

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setSubmitting(true);
    setError('');

    try {
      const taskId = task._id || task.id;
      await api.post(`/api/tasks/${taskId}/comments`, {
        text: commentText.trim(),
      });
      setCommentText('');
      onCommentAdded();
    } catch (err: any) {
      setError(err.message || t('comment_failed'));
    } finally {
      setSubmitting(false);
    }
  };

  // কমেন্টের ভেতর @মেনশন হাইলাইট করার হেল্পার
  const renderCommentText = (text: string) => {
    const parts = text.split(/(@[a-zA-Z0-9_\u0980-\u09FF.-]+)/g);
    return parts.map((part, index) => {
      if (part.startsWith('@')) {
        return (
          <span
            key={index}
            className="text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-950/70 px-1.5 py-0.5 rounded-md"
          >
            {part}
          </span>
        );
      }
      return part;
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-8">
        {/* হেডার */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 rounded-md font-bold">
              #{((task._id || task.id) as string).slice(-6)}
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white truncate max-w-md">
              {task.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* কনটেন্ট বডি */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* আপলোডার ট্রেস ও মেটা ইনফো */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
            {/* আপলোডারের তথ্য */}
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm">
                {task.uploaderName.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t('uploaded_by')}</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {task.uploaderName}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{task.uploaderEmail}</p>
              </div>
            </div>

            {/* তারিখ ও স্টেশন */}
            <div className="text-right flex flex-col items-end gap-1.5">
              {task.station && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold">
                  <TrainFront className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>{getStationName(task.station, language)}</span>
                </div>
              )}
              <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 justify-end">
                <Clock className="w-3.5 h-3.5" />
                <span>{new Date(task.createdAt).toLocaleDateString()}</span>
              </div>
              {task.dueDate && (
                <div className="text-xs text-indigo-600 dark:text-indigo-400 font-medium flex items-center gap-1 justify-end">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{t('due')}: {task.dueDate}</span>
                </div>
              )}
            </div>
          </div>

          {/* সংযুক্ত ছবি (Attached Image) */}
          {task.imageUrl && (
            <div>
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 group">
                <img
                  src={task.imageUrl}
                  alt={task.title}
                  className="w-full max-h-80 object-cover rounded-2xl"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
                <a
                  href={task.imageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute bottom-3 right-3 px-3 py-1.5 bg-slate-900/80 hover:bg-slate-900 text-white rounded-xl text-xs font-semibold backdrop-blur-xs flex items-center gap-1.5 opacity-90 hover:opacity-100 transition shadow-lg"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{t('click_to_view_image')}</span>
                </a>
              </div>
            </div>
          )}

          {/* বিস্তারিত বিবরণ */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              {t('desc_heading')}
            </h3>
            <div className="text-sm text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 whitespace-pre-line leading-relaxed">
              {task.description || t('no_desc')}
            </div>
          </div>

          {/* অ্যাসাইনিদের তালিকা */}
          {task.assignees && task.assignees.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>{t('assignees_heading')}</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {task.assignees.map((assignee, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800 rounded-xl text-xs"
                  >
                    <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold">
                      {assignee.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-semibold text-indigo-900 dark:text-indigo-200">
                      {assignee.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ট্যাগস */}
          {task.tags && task.tags.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>{t('tags_heading')}</span>
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {task.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          <hr className="border-slate-200 dark:border-slate-800" />

          {/* কমেন্টস ও আলোচনা থ্রেড */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>{t('discussion_heading')} ({task.comments ? task.comments.length : 0})</span>
            </h3>

            {error && (
              <div className="p-3 text-xs text-red-700 bg-red-50 dark:bg-red-950/50 rounded-xl border border-red-200 dark:border-red-900 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* কমেন্টস লিস্ট */}
            <div className="space-y-3">
              {(!task.comments || task.comments.length === 0) ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-3 text-center bg-slate-50 dark:bg-slate-800/30 rounded-xl">
                  {t('no_comments')}
                </p>
              ) : (
                task.comments.map((comment, index) => (
                  <div
                    key={index}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {comment.userName}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(comment.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {renderCommentText(comment.text)}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* নতুন কমেন্ট লেখার ইনপুট */}
            <form onSubmit={handleAddComment} className="flex gap-2 pt-2">
              <input
                type="text"
                placeholder={t('comment_placeholder')}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500 transition"
              />
              <button
                type="submit"
                disabled={submitting || !commentText.trim()}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl transition text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                {submitting ? (
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>{t('btn_send')}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
