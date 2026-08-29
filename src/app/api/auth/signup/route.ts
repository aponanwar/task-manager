/**
 * User Signup API Route (MongoDB + JWT + Rate Limiter + Vercel Deployment Diagnostics)
 * -------------------------------------------------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই এপিআই রুটটি নতুন ব্যবহারকারী রেজিস্ট্রেশন করে।
 * Vercel-এ ডিপ্লয় করার পর ডাটাবেজ কানেকশন বা আইপি হোয়াইটলিস্ট না থাকার কারণে
 * ইউজার তৈরি ব্যর্থ হলে সুনির্দিষ্ট এরর মেসেজ ও ডায়াগনস্টিক তথ্য প্রদান করে।
 */

import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';
import { signToken } from '@/lib/jwt';
import { checkRateLimit, RateLimitPolicies } from '@/lib/rateLimiter';

export async function POST(request: Request) {
  try {
    // ১. রেট লিমিট যাচাই (প্রতি ঘণ্টায় সর্বোচ্চ ১০ বার)
    const rateLimit = checkRateLimit(request, 'signup', RateLimitPolicies.SIGNUP);
    if (!rateLimit.isAllowed) {
      return rateLimit.response!;
    }

    const body = await request.json();
    const { name, email, password, role } = body;

    // ২. ইনপুট ভ্যালিডেশন
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        { error: 'অনুগ্রহ করে আপনার নাম প্রদান করুন।' },
        { status: 400 }
      );
    }

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json(
        { error: 'একটি সঠিক ইমেইল ঠিকানা প্রদান করুন।' },
        { status: 400 }
      );
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return NextResponse.json(
        { error: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' },
        { status: 400 }
      );
    }

    // ৩. ডাটাবেজ কানেকশন নিশ্চিত করা
    try {
      await connectToDatabase();
    } catch (dbError: any) {
      console.error('[Signup DB Connection Error on Vercel]:', dbError.message);
      
      const isMissingUri = !process.env.MONGODB_URI;
      const isWhitelistIssue =
        dbError.name === 'MongooseServerSelectionError' ||
        dbError.message?.includes('timed out') ||
        dbError.message?.includes('whitelist') ||
        dbError.message?.includes('querySrv');

      if (isMissingUri) {
        return NextResponse.json(
          {
            error:
              'Vercel-এ MONGODB_URI ভ্যারিয়েবল সেট করা নেই! দয়া করে Vercel Dashboard > Project Settings > Environment Variables-এ MONGODB_URI যোগ করুন।',
            code: 'MISSING_MONGODB_URI',
          },
          { status: 500 }
        );
      }

      if (isWhitelistIssue) {
        return NextResponse.json(
          {
            error:
              'MongoDB Atlas-এ সংযোগ করতে পারছে না! Vercel এর আইপি ডাইনামিক হওয়ায় MongoDB Atlas > Network Access-এ গিয়ে "0.0.0.0/0" (Allow Access from Anywhere) আইপি যোগ করতে হবে।',
            code: 'ATLAS_IP_NOT_WHITELISTED',
            details: dbError.message,
          },
          { status: 503 }
        );
      }

      return NextResponse.json(
        {
          error: `ডাটাবেজ সংযোগ ব্যর্থ হয়েছে: ${dbError.message}`,
          code: 'DB_CONNECTION_FAILED',
        },
        { status: 500 }
      );
    }

    const cleanEmail = email.toLowerCase().trim();
    const cleanName = name.trim();

    // ৪. ইমেইল পূর্বে ব্যবহার হয়েছে কি না চেক
    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return NextResponse.json(
        { error: 'এই ইমেইলটি দিয়ে ইতিমধ্যে একটি একাউন্ট খোলা হয়েছে।' },
        { status: 409 }
      );
    }

    // ৫. পাসওয়ার্ড হ্যাশ করা
    const hashedPassword = await bcrypt.hash(password, 10);

    // ৬. রোল নির্ধারণ (প্রথম নিবন্ধিত ইউজার স্বয়ংক্রিয়ভাবে admin)
    const totalUsers = await User.countDocuments();
    const assignedRole = role && ['admin', 'member', 'viewer'].includes(role)
      ? role
      : totalUsers === 0
      ? 'admin'
      : 'member';

    // ৭. ইউজার ডাটাবেজে তৈরি ও সংরক্ষণ
    const newUser = await User.create({
      name: cleanName,
      email: cleanEmail,
      password: hashedPassword,
      role: assignedRole,
    });

    // ৮. স্বয়ংক্রিয় Bearer JWT টোকেন তৈরি
    const token = signToken({
      id: newUser._id.toString(),
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
    });

    return NextResponse.json(
      {
        message: 'একাউন্ট সফলভাবে তৈরি হয়েছে!',
        token,
        user: {
          id: newUser._id.toString(),
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('[Signup API Unhandled Error]', error);
    return NextResponse.json(
      {
        error: error.message || 'সার্ভারে সমস্যা হয়েছে। অনুগ্রহ করে পরে আবার চেষ্টা করুন।',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}
