/**
 * TypeScript Interfaces & Types
 * বাংলা ব্যাখ্যা: এই ফাইলটিতে প্রজেক্টের ইউজার এবং টাস্ক সংক্রান্ত সমস্ত ডেটা স্ট্রাকচারের টাইপ ডিফাইন করা হয়েছে।
 */

// ইউজার টাইপ
export interface User {
  id: number;
  name: string;
  email: string;
  password?: string;
  image?: string | null;
  created_at: Date;
}

// টাস্ক স্ট্যাটাস টাইপ
export type TaskStatus = 'pending' | 'in_progress' | 'completed';

// টাস্কের অগ্রাধিকার (Priority) টাইপ
export type TaskPriority = 'low' | 'medium' | 'high';

// টাস্ক টাইপ
export interface Task {
  id: number;
  user_id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

// নতুন টাস্ক তৈরি বা আপডেটের জন্য ইনপুট টাইপ
export interface TaskInput {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_date?: string | null;
}

// ড্যাশবোর্ড পরিসংখ্যান টাইপ
export interface TaskStats {
  total: number;
  pending: number;
  in_progress: number;
  completed: number;
}
