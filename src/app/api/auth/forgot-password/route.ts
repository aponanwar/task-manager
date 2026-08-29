/**
 * Forgot Password API Route (OTP Dispatcher + Rate Limiter)
 * ----------------------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই এপিআই রুটটি ওটিপি তৈরি করে ইমেইলে পাঠায়।
 * রেট লিমিটারের মাধ্যমে নিশ্চিত করা হয়েছে যাতে কোনো নির্দিষ্ট আইপি থেকে ১৫ মিনিটে
 * ৫ বারের বেশি ওটিপি রিকোয়েস্ট পাঠিয়ে স্প্যাম বা ব্রুট ফোর্স না করতে পারে।
 */

import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';
import { sendOtpEmail } from '@/lib/email';
import { checkRateLimit, RateLimitPolicies } from '@/lib/rateLimiter';

export async function POST(request: Request) {
  try {
    // রেট লিমিট যাচাই (১৫ মিনিটে সর্বোচ্চ ৫ বার)
    const rateLimit = checkRateLimit(request, 'forgot-password', RateLimitPolicies.OTP_PASSWORD_RESET);
    if (!rateLimit.isAllowed) {
      return rateLimit.response!;
    }

    const { email } = await request.json();

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json(
        { error: 'একটি সঠিক ইমেইল ঠিকানা প্রদান করুন।' },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const cleanEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: cleanEmail });

    if (!user) {
      return NextResponse.json(
        { error: 'এই ইমেইল ঠিকানায় কোনো একাউন্ট পাওয়া যায়নি।' },
        { status: 404 }
      );
    }

    // ৬-সংখ্যার ওটিপি তৈরি
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // ১০ মিনিট

    user.resetOtp = otp;
    user.resetOtpExpires = expiresAt;
    await user.save();

    // ইমেইলে ওটিপি পাঠানো
    await sendOtpEmail(cleanEmail, otp);

    return NextResponse.json({
      message: 'আপনার ইমেইলে ৬-ডিজিটের ওটিপি (OTP) কোড পাঠানো হয়েছে!',
      devOtp: process.env.NODE_ENV === 'development' && !process.env.SMTP_USER ? otp : undefined,
    });
  } catch (error: any) {
    console.error('[Forgot Password Error]', error);
    return NextResponse.json(
      { error: 'ওটিপি পাঠাতে সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।' },
      { status: 500 }
    );
  }
}
