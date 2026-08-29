/**
 * Users / Team Members API Route (Dual Auth + Rate Limiter)
 * ---------------------------------------------------------
 * বাংলা ব্যাখ্যা:
 * টিম মেম্বারদের তালিকা রিটার্ন করার এই এপিআই রুটে রেট লিমিট এবং ডুয়াল অথেনটিকেশন প্রযোজ্য।
 */

import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';
import { getAuthUser } from '@/lib/authHelper';
import { checkRateLimit, RateLimitPolicies } from '@/lib/rateLimiter';

export async function GET(request: Request) {
  try {
    const rateLimit = checkRateLimit(request, 'users-list', RateLimitPolicies.GENERAL_API);
    if (!rateLimit.isAllowed) return rateLimit.response!;

    const authUser = await getAuthUser(request);
    if (!authUser || !authUser.id) {
      return NextResponse.json({ error: 'অননুমোদিত প্রবেশ!' }, { status: 401 });
    }

    await connectToDatabase();

    const users = await User.find({}, 'name email image role createdAt').sort({ name: 1 });

    return NextResponse.json({
      users: users.map((u) => ({
        id: u._id.toString(),
        _id: u._id.toString(),
        name: u.name,
        email: u.email,
        image: u.image,
        role: u.role,
      })),
    });
  } catch (error: any) {
    console.error('[GET Users Error]', error);
    return NextResponse.json({ error: 'টিম মেম্বারদের লোড করতে ব্যর্থ।' }, { status: 500 });
  }
}
