'use client';

/**
 * TaskModal Component (টাস্ক তৈরি ও সম্পাদনা মোডাল - i18n)
 * -----------------------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই মোডালটি দিয়ে ব্যবহারকারী নতুন টাস্ক তৈরি এবং বিদ্যমান টাস্ক এডিট করতে পারেন।
 * টাইটেল, বিবরণ, স্ট্যাটাস, প্রায়োরিটি, ডিউ ডেট, ট্যাগ এবং একাধিক টিম মেম্বার
 * অ্যাসাইন করার সুবিধা অন্তর্ভুক্ত রয়েছে।
 */

import React, { useState, useEffect, useRef } from 'react';
import { Task, TaskInput, TaskPriority, TaskStatus } from '@/types';
import api from '@/lib/api';
import {
  X,
  Calendar,
  AlertCircle,
  Tag,
  Users,
  Check,
  UploadCloud,
  Image as ImageIcon,
  Trash2,
  Loader2,
  Link as LinkIcon,
  Camera,
  Images,
  RefreshCw,
  TrainFront,
} from 'lucide-react';
import { useLanguage } from './LanguageProvider';
import { DHAKA_METRO_STATIONS } from '@/lib/stations';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: TaskInput, taskId?: string) => Promise<void>;
  taskToEdit?: Task | null;
}

export default function TaskModal({
  isOpen,
  onClose,
  onSubmit,
  taskToEdit,
}: TaskModalProps) {
  const { t, language } = useLanguage();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('pending');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [station, setStation] = useState('Uttara North');
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // লাইভ ক্যামেরা স্টেটসমূহ
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState('');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [tagsInput, setTagsInput] = useState('');
  const [selectedAssigneeIds, setSelectedAssigneeIds] = useState<string[]>([]);
  
  const [teamUsers, setTeamUsers] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // টিম মেম্বারদের তালিকা ফেচ করা
  useEffect(() => {
    if (isOpen) {
      const fetchTeam = async () => {
        try {
          setLoadingUsers(true);
          const res = await api.get('/api/users');
          setTeamUsers(res.data.users || []);
        } catch (e) {
          console.error('Failed to load team users', e);
        } finally {
          setLoadingUsers(false);
        }
      };
      fetchTeam();
    }
  }, [isOpen]);

  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title);
      setDescription(taskToEdit.description || '');
      setStatus(taskToEdit.status);
      setPriority(taskToEdit.priority);
      setDueDate(taskToEdit.dueDate || '');
      setStation(taskToEdit.station || 'Uttara North');
      setImageUrl(taskToEdit.imageUrl || '');
      setTagsInput(taskToEdit.tags ? taskToEdit.tags.join(', ') : '');
      const existingAssigneeIds = taskToEdit.assignees
        ? taskToEdit.assignees.map((a) => (a.userId ? a.userId.toString() : '')).filter(Boolean)
        : [];
      setSelectedAssigneeIds(existingAssigneeIds);
    } else {
      setTitle('');
      setDescription('');
      setStatus('pending');
      setPriority('medium');
      setDueDate('');
      setStation('Uttara North');
      setImageUrl('');
      setTagsInput('');
      setSelectedAssigneeIds([]);
    }
    setError('');
    setUploadError('');
    setShowUrlInput(false);
  }, [taskToEdit, isOpen]);

  // ক্লাউডিনারিতে ফাইল আপলোড হ্যান্ডলার
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (PNG, JPG, WEBP, GIF)');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image size must be less than 5MB');
      return;
    }

    try {
      setUploading(true);
      setUploadError('');
      const formData = new FormData();
      formData.append('file', file);

      const res = await api.post('/api/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (res.data.url) {
        setImageUrl(res.data.url);
      }
    } catch (err: any) {
      console.error('Upload failed', err);
      setUploadError(
        err.response?.data?.error || err.message || t('image_upload_failed')
      );
    } finally {
      setUploading(false);
      // রিসেট ফাইল ইনপুট যাতে একই ফাইল পুনরায় সিলেক্ট করা যায়
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // ক্যামেরা বন্ধ করার ফাংশন
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
    setCapturedImage(null);
    setCameraError('');
  };

  // লাইভ ক্যামেরা শুরু করার ফাংশন
  const startCamera = async (mode: 'environment' | 'user' = facingMode) => {
    setIsCameraActive(true);
    setCapturedImage(null);
    setCameraError('');

    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: mode,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch (err: any) {
      console.warn('Camera facingMode error, attempting general fallback:', err);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
      } catch (fallbackErr: any) {
        console.error('All camera attempts failed:', fallbackErr);
        setCameraError(t('camera_not_supported'));
      }
    }
  };

  // ক্যামেরা সুইচ (ফ্রন্ট / ব্যাক)
  const switchCamera = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    startCamera(nextMode);
  };

  // ফ্রেম ক্যাপচার করা
  const captureSnapshot = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      setCapturedImage(dataUrl);
    }
  };

  // Base64 ডেটা ইউআরএলকে ফেচ ছাড়াই সরাসরি ব্লবে রূপান্তর করার হেল্পার
  const base64ToBlob = (dataUrl: string): Blob => {
    const parts = dataUrl.split(',');
    const mime = parts[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
    const binaryStr = atob(parts[1]);
    const len = binaryStr.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }
    return new Blob([bytes], { type: mime });
  };

  // ক্যাপচার করা ছবি ক্লাউডিনারিতে আপলোড
  const confirmCapturedPhoto = async () => {
    if (!capturedImage) return;
    const photoToUpload = capturedImage;
    stopCamera();

    try {
      setUploading(true);
      setUploadError('');
      const resBlob = base64ToBlob(photoToUpload);
      const file = new File([resBlob], `camera_${Date.now()}.jpg`, { type: 'image/jpeg' });
      const formData = new FormData();
      formData.append('file', file);

      const res = await api.post('/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data.url) {
        setImageUrl(res.data.url);
      }
    } catch (err: any) {
      console.error('Camera upload failed', err);
      setUploadError(
        err.response?.data?.error || err.message || t('image_upload_failed')
      );
    } finally {
      setUploading(false);
    }
  };

  // কম্পোনেন্ট আনমাউন্ট বা মোডাল বন্ধে ক্যামেরা বন্ধ
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const handleModalClose = () => {
    stopCamera();
    onClose();
  };

  if (!isOpen) return null;

  const toggleAssignee = (userId: string) => {
    if (selectedAssigneeIds.includes(userId)) {
      setSelectedAssigneeIds(selectedAssigneeIds.filter((id) => id !== userId));
    } else {
      setSelectedAssigneeIds([...selectedAssigneeIds, userId]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError(t('task_title_label'));
      return;
    }

    if (!station.trim()) {
      setError(t('station_required_error'));
      return;
    }

    setLoading(true);
    setError('');

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    try {
      const taskId = taskToEdit ? ((taskToEdit._id || taskToEdit.id) as string) : undefined;
      await onSubmit(
        {
          title: title.trim(),
          description: description.trim(),
          status,
          priority,
          dueDate: dueDate || undefined,
          station: station.trim(),
          imageUrl: imageUrl.trim() || undefined,
          tags,
          assigneeIds: selectedAssigneeIds,
        },
        taskId
      );
      handleModalClose();
    } catch (err: any) {
      setError(err.message || 'Error saving task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-8">
        {/* হেডার */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {taskToEdit ? t('modal_edit_title') : t('modal_create_title')}
          </h2>
          <button
            onClick={handleModalClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ফর্ম কনটেন্ট */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3 text-xs text-red-700 bg-red-50 dark:bg-red-950/50 rounded-xl border border-red-200 dark:border-red-900 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* টাস্ক টাইটেল */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
              {t('task_title_label')}
            </label>
            <input
              type="text"
              required
              placeholder={t('task_title_placeholder')}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* টাস্ক ডেসক্রিপশন */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
              {t('task_desc_label')}
            </label>
            <textarea
              rows={3}
              placeholder={t('task_desc_placeholder')}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          {/* স্ট্যাটাস ও প্রায়োরিটি */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                {t('task_status_label')}
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              >
                <option value="pending">{t('status_pending')}</option>
                <option value="in_progress">{t('status_in_progress')}</option>
                <option value="in_review">{t('status_in_review')}</option>
                <option value="completed">{t('status_completed')}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                {t('task_priority_label')}
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              >
                <option value="low">{t('priority_low')}</option>
                <option value="medium">{t('priority_medium')}</option>
                <option value="high">{t('priority_high')}</option>
                <option value="urgent">{t('priority_urgent')}</option>
              </select>
            </div>
          </div>

          {/* মেট্রোরেল স্টেশন নির্বাচন (বাধ্যতামূলক) */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1 flex items-center gap-1.5">
              <TrainFront className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{t('station_label')}</span>
            </label>
            <select
              required
              value={station}
              onChange={(e) => setStation(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            >
              {DHAKA_METRO_STATIONS.map((s) => (
                <option key={s.id} value={s.nameEn}>
                  {language === 'bn' ? `${s.nameBn} (${s.nameEn})` : `${s.nameEn} (${s.nameBn})`}
                </option>
              ))}
            </select>
          </div>

          {/* ডিউ ডেট ও ট্যাগস */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                {t('task_due_label')}
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                {t('task_tags_label')}
              </label>
              <input
                type="text"
                placeholder={t('task_tags_placeholder')}
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* টাস্ক ছবি (Cloudinary Image Upload) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>{t('task_image_label')}</span>
              </label>
              <button
                type="button"
                onClick={() => setShowUrlInput(!showUrlInput)}
                className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <LinkIcon className="w-3 h-3" />
                <span>{showUrlInput ? t('upload_image') : t('or_enter_image_url')}</span>
              </button>
            </div>

            {uploadError && (
              <div className="p-2.5 mb-2 text-xs text-red-700 bg-red-50 dark:bg-red-950/50 rounded-xl border border-red-200 dark:border-red-900 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            {/* ইমেজ প্রিভিউ অথবা ক্যামেরা অথবা গ্যালারি অপশন */}
            {imageUrl ? (
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 group bg-slate-50 dark:bg-slate-800">
                <img
                  src={imageUrl}
                  alt="Task preview"
                  className="w-full h-48 object-cover"
                />
                <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setImageUrl('')}
                    className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-lg cursor-pointer transition"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>{t('remove_image')}</span>
                  </button>
                </div>
              </div>
            ) : uploading ? (
              <div className="w-full h-36 rounded-2xl border-2 border-dashed border-indigo-300 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/20 flex flex-col items-center justify-center gap-2 text-indigo-600 dark:text-indigo-400">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span className="text-xs font-semibold">{t('uploading_image')}</span>
              </div>
            ) : isCameraActive ? (
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-black p-3 space-y-3">
                <div className="flex items-center justify-between text-white text-xs pb-1 border-b border-slate-800">
                  <span className="font-semibold flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-rose-500 animate-pulse" />
                    {t('camera_modal_title')}
                  </span>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="text-slate-400 hover:text-white text-xs font-medium cursor-pointer"
                  >
                    {t('close_camera')}
                  </button>
                </div>

                {cameraError ? (
                  <div className="py-6 text-center text-xs text-rose-400 space-y-3">
                    <p>{cameraError}</p>
                    <button
                      type="button"
                      onClick={() => {
                        stopCamera();
                        cameraInputRef.current?.click();
                      }}
                      className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      {t('upload_from_camera')} (Native)
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {capturedImage ? (
                      <div className="relative rounded-xl overflow-hidden bg-slate-900">
                        <img
                          src={capturedImage}
                          alt="Captured photo"
                          className="w-full h-56 sm:h-64 object-contain rounded-xl"
                        />
                      </div>
                    ) : (
                      <div className="relative rounded-xl overflow-hidden bg-slate-950">
                        <video
                          ref={videoRef}
                          autoPlay
                          playsInline
                          muted
                          className="w-full h-56 sm:h-64 object-cover rounded-xl"
                        />
                      </div>
                    )}

                    {/* ক্যামেরা কন্ট্রোল বাটনসমূহ */}
                    <div className="flex items-center justify-center gap-3 pt-1">
                      {capturedImage ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setCapturedImage(null)}
                            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer transition"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>{t('retake_photo')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={confirmCapturedPhoto}
                            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer transition shadow-md"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>{t('use_photo')}</span>
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={switchCamera}
                            title={t('switch_camera')}
                            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl cursor-pointer transition"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={captureSnapshot}
                            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center gap-2 cursor-pointer transition shadow-lg shadow-indigo-600/30"
                          >
                            <Camera className="w-4 h-4" />
                            <span>{t('capture_photo')}</span>
                          </button>

                          <button
                            type="button"
                            onClick={stopCamera}
                            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-xl cursor-pointer transition"
                          >
                            {t('btn_cancel')}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : showUrlInput ? (
              <div>
                <input
                  type="url"
                  placeholder={t('image_url_placeholder')}
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            ) : (
              <div>
                {/* লুকানো ফাইল ইনপুটস */}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  className="hidden"
                />
                <input
                  type="file"
                  ref={cameraInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                />

                {/* গ্যালারি এবং লাইভ ক্যামেরা বাটন গ্রিড */}
                <div className="grid grid-cols-2 gap-3">
                  {/* ১. গ্যালারি অপশন */}
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="p-4 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-600 bg-slate-50 dark:bg-slate-800/40 hover:bg-indigo-50/30 dark:hover:bg-indigo-950/20 transition cursor-pointer flex flex-col items-center justify-center gap-2 text-center group"
                  >
                    <div className="p-3 bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 rounded-2xl group-hover:scale-110 transition-transform">
                      <Images className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                        {t('upload_from_gallery')}
                      </span>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                        PNG, JPG, WEBP, GIF
                      </p>
                    </div>
                  </div>

                  {/* ২. লাইভ ক্যামেরা অপশন */}
                  <div
                    onClick={() => startCamera()}
                    className="p-4 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-rose-400 dark:hover:border-rose-600 bg-slate-50 dark:bg-slate-800/40 hover:bg-rose-50/30 dark:hover:bg-rose-950/20 transition cursor-pointer flex flex-col items-center justify-center gap-2 text-center group"
                  >
                    <div className="p-3 bg-rose-50 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 rounded-2xl group-hover:scale-110 transition-transform">
                      <Camera className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                        {t('upload_from_camera')}
                      </span>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                        Webcam / Mobile Camera
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* মাল্টি-অ্যাসাইনি সিলেক্টর */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>{t('task_assignees_label')}</span>
            </label>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mb-2">
              {t('assignees_hint')}
            </p>

            {loadingUsers ? (
              <p className="text-xs text-slate-400">Loading team members...</p>
            ) : (
              <div className="grid grid-cols-2 gap-2 max-h-36 overflow-y-auto p-1 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-800">
                {teamUsers.map((user) => {
                  const isSelected = selectedAssigneeIds.includes(user.id || user._id);
                  return (
                    <div
                      key={user.id || user._id}
                      onClick={() => toggleAssignee(user.id || user._id)}
                      className={`flex items-center justify-between p-2 rounded-xl text-xs cursor-pointer border transition ${
                        isSelected
                          ? 'bg-indigo-50 dark:bg-indigo-950/70 border-indigo-300 dark:border-indigo-800 text-indigo-900 dark:text-indigo-200'
                          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                          {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <div className="truncate">
                          <p className="font-semibold truncate">{user.name}</p>
                          <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
                        </div>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* অ্যাকশন বাটনসমূহ */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={handleModalClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition cursor-pointer"
            >
              {t('btn_cancel')}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl transition shadow-xs disabled:opacity-50 cursor-pointer"
            >
              {loading ? t('btn_creating') : t('btn_save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
