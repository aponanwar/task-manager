/**
 * Task Mongoose Model
 * -------------------
 * বাংলা ব্যাখ্যা:
 * এই ফাইলটিতে MongoDB এর জন্য টাস্ক স্কিমা ও মডেল তৈরি করা হয়েছে।
 * এতে রয়েছে:
 * ১. Core Task LifeCycle: title, description, status, priority, dueDate, tags
 * ২. Trace of Uploader: userId, uploaderName, uploaderEmail, uploaderImage
 * ৩. Multi-Assignees: এক বা একাধিক টিম মেম্বারকে অ্যাসাইন করার তালিকা
 * ৪. Comments & @Mentions: টিম মেম্বারদের মন্তব্য ও মেনশন ট্র্যাকিং
 */

import mongoose, { Schema, Document, Model } from 'mongoose';

export type TaskStatus = 'pending' | 'in_progress' | 'in_review' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface IAssignee {
  userId: mongoose.Types.ObjectId;
  name: string;
  email: string;
  image?: string | null;
}

export interface IComment {
  _id?: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  userName: string;
  userImage?: string | null;
  text: string;
  mentions: string[];
  createdAt: Date;
}

export interface ITask extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string | null;
  imageUrl?: string | null;
  station: string;
  tags: string[];
  userId: mongoose.Types.ObjectId;
  uploaderName: string;
  uploaderEmail: string;
  uploaderImage?: string | null;
  assignees: IAssignee[];
  comments: IComment[];
  createdAt: Date;
  updatedAt: Date;
}

const AssigneeSchema = new Schema<IAssignee>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    image: { type: String, default: null },
  },
  { _id: false }
);

const CommentSchema = new Schema<IComment>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  userName: { type: String, required: true },
  userImage: { type: String, default: null },
  text: { type: String, required: true },
  mentions: [{ type: String }],
  createdAt: { type: Date, default: Date.now },
});

const TaskSchema = new Schema<ITask>(
  {
    title: {
      type: String,
      required: [true, 'টাস্কের শিরোনাম প্রদান করা আবশ্যক'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'in_review', 'completed'],
      default: 'pending',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    dueDate: {
      type: String,
      default: null,
    },
    imageUrl: {
      type: String,
      default: null,
    },
    station: {
      type: String,
      required: [true, 'মেট্রোরেল স্টেশন নির্বাচন করা আবশ্যক'],
      default: 'Uttara North',
      trim: true,
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    // টাস্ক আপলোডারের ট্রেস ও তথ্য
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    uploaderName: {
      type: String,
      required: true,
    },
    uploaderEmail: {
      type: String,
      required: true,
    },
    uploaderImage: {
      type: String,
      default: null,
    },
    // সিঙ্গেল বা মাল্টি-অ্যাসাইনি তালিকা
    assignees: [AssigneeSchema],
    // টিম কোলাবোরেশন কমেন্টস ও মেনশন
    comments: [CommentSchema],
  },
  {
    timestamps: true,
  }
);

// ইনডেক্সিং (দ্রুত ফিল্টারিং এবং সার্চের জন্য)
TaskSchema.index({ status: 1 });
TaskSchema.index({ priority: 1 });
TaskSchema.index({ station: 1 });
TaskSchema.index({ userId: 1 });
TaskSchema.index({ 'assignees.userId': 1 });
TaskSchema.index({ title: 'text', description: 'text' });

const Task: Model<ITask> =
  mongoose.models.Task || mongoose.model<ITask>('Task', TaskSchema);

export default Task;
