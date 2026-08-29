/**
 * Standalone JWT Token Generator API Route
 * -----------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই এপিআই রুটটি বর্তমান লগইন করা ব্যবহারকারীর জন্য একটি বৈধ Bearer JWT টোকেন
 * প্রদান করে, যা মোবাইল অ্যাপ, পোস্টম্যান বা যেকোনো থার্ড পার্টি ক্লায়েন্ট থেকে
 * API ব্যবহারের ক্ষেত্রে প্রযোজ্য।
 */

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { signToken } from '@/lib/jwt';
import { checkRateLimit, RateLimitPolicies } from '@/lib/rateLimiter';

export async function GET(request: Request) {
  // রেট লিমিট যাচাই
  const rateLimit = checkRateLimit(request, 'token-gen', RateLimitPolicies.GENERAL_API);
  if (!rateLimit.isAllowed) {
    return rateLimit.response!;
  }

  const session = await getServerSession(authOptions);

  if (!session || !session.user?.id) {
    return NextResponse.json(
      { error: 'অননুমোদিত প্রবেশ! টোকেন পেতে প্রথমে লগইন করুন।' },
      { status: 401 }
    );
  }

  // ৭ দিনের মেয়াদী JWT টোকেন তৈরি
  const token = signToken({
    id: session.user.id,
    email: session.user.email || '',
    name: session.user.name || '',
    role: session.user.role || 'member',
  });

  return NextResponse.json({
    tokenType: 'Bearer',
    token,
    expiresIn: '7d',
    user: {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      role: session.user.role,
    },
  });
}
