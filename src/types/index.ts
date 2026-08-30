/**
 * TypeScript Interfaces & Types
 * বাংলা ব্যাখ্যা: এই ফাইলটিতে প্রজেক্টের ইউজার, টাস্ক, অ্যাসাইনি, কমেন্ট এবং রোলের টাইপসমূহ নির্ধারিত রয়েছে।
 */

export type UserRole = 'admin' | 'member' | 'viewer';

export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  createdAt?: string;
}

export type TaskStatus = 'pending' | 'in_progress' | 'in_review' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Assignee {
  userId: string;
  name: string;
  email: string;
  image?: string | null;
}

export interface TaskComment {
  _id?: string;
  userId: string;
  userName: string;
  userImage?: string | null;
  text: string;
  mentions: string[];
  createdAt: string;
}

export interface Task {
  _id: string;
  id?: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  imageUrl?: string | null;
  station: string;
  tags: string[];
  userId: string;
  uploaderName: string;
  uploaderEmail: string;
  uploaderImage?: string | null;
  assignees: Assignee[];
  comments: TaskComment[];
  createdAt: string;
  updatedAt: string;
}

export interface TaskInput {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | null;
  imageUrl?: string | null;
  station: string;
  tags?: string[];
  assigneeIds?: string[];
}

export interface TaskStats {
  total: number;
  pending: number;
  in_progress: number;
  in_review: number;
  completed: number;
  myTasks: number;
  assignedToMe: number;
}
