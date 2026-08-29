/**
 * Reset Password API Route (Verify OTP + Rate Limiter)
 * -----------------------------------------------------
 * বাংলা ব্যাখ্যা:
 * ওটিপি যাচাই ও পাসওয়ার্ড আপডেটের এই রুটে রেট লিমিটার ব্যবহার করা হয়েছে,
 * যাতে কোনো হ্যাকার ক্রমান্বয়ে ওটিপি গেস (Brute-force Guessing) করতে না পারে।
 */

import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';
import { checkRateLimit, RateLimitPolicies } from '@/lib/rateLimiter';

export async function POST(request: Request) {
  try {
    // রেট লিমিট যাচাই (১৫ মিনিটে সর্বোচ্চ ৫ বার)
    const rateLimit = checkRateLimit(request, 'reset-password', RateLimitPolicies.OTP_PASSWORD_RESET);
    if (!rateLimit.isAllowed) {
      return rateLimit.response!;
    }

    const { email, otp, newPassword } = await request.json();

    if (!email || !otp || !newPassword) {
      return NextResponse.json(
        { error: 'ইমেইল, ওটিপি এবং নতুন পাসওয়ার্ড প্রদান করা আবশ্যক।' },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const cleanEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: cleanEmail });

    if (!user) {
      return NextResponse.json(
        { error: 'ইউজার পাওয়া যায়নি।' },
        { status: 404 }
      );
    }

    // ওটিপি ও মেয়াদ যাচাই
    if (!user.resetOtp || user.resetOtp !== otp.trim()) {
      return NextResponse.json(
        { error: 'ভুল ওটিপি কোড প্রদান করা হয়েছে।' },
        { status: 400 }
      );
    }

    if (!user.resetOtpExpires || new Date() > user.resetOtpExpires) {
      return NextResponse.json(
        { error: 'ওটিপির মেয়াদ শেষ হয়ে গেছে! অনুগ্রহ করে পুনরায় ওটিপি রিকোয়েস্ট করুন।' },
        { status: 400 }
      );
    }

    // নতুন পাসওয়ার্ড হ্যাশ করে সেভ
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.resetOtp = null;
    user.resetOtpExpires = null;
    await user.save();

    return NextResponse.json({
      message: 'পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে! এখন লগইন করুন।',
    });
  } catch (error: any) {
    console.error('[Reset Password Error]', error);
    return NextResponse.json(
      { error: 'পাসওয়ার্ড রিসেট করতে সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}
