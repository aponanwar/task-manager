/**
 * User Mongoose Model
 * -------------------
 * বাংলা ব্যাখ্যা:
 * এই ফাইলটিতে MongoDB এর জন্য ইউজার স্কিমা ও মডেল তৈরি করা হয়েছে।
 * এতে ইউজারের নাম, ইমেইল, হ্যাশ করা পাসওয়ার্ড, ছবি, রোল (admin, member, viewer)
 * এবং পাসওয়ার্ড রিসেট করার ৬-ডিজিটের OTP রাখার ফিল্ড রয়েছে।
 */

import mongoose, { Schema, Document, Model } from 'mongoose';

export type UserRole = 'admin' | 'member' | 'viewer';

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  password?: string;
  image?: string | null;
  role: UserRole;
  resetOtp?: string | null;
  resetOtpExpires?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'নাম প্রদান করা বাধ্যতামূলক'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'ইমেইল প্রদান করা বাধ্যতামূলক'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      // গুগল সাইন-ইন ব্যবহারকারীদের ক্ষেত্রে পাসওয়ার্ড থাকবে না
      required: false,
    },
    image: {
      type: String,
      default: null,
    },
    role: {
      type: String,
      enum: ['admin', 'member', 'viewer'],
      default: 'member',
    },
    resetOtp: {
      type: String,
      default: null,
    },
    resetOtpExpires: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// হট রিলোডে মডেল একাধিকবার কম্পাইল হওয়া রোধ করা
const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;
