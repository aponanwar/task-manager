/**
 * Admin User Role Control API Route
 * ---------------------------------
 * বাংলা ব্যাখ্যা:
 * এই এপিআই রুটটি শুধুমাত্র অ্যাডমিন ব্যবহারকারীদের জন্য উন্মুক্ত।
 * এর মাধ্যমে অ্যাডমিন যেকোনো রেজিস্ট্রার্ড ইউজারের রোল (admin, member, viewer) পরিবর্তন করতে পারেন।
 */

import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';
import { getAuthUser } from '@/lib/authHelper';
import { checkRateLimit, RateLimitPolicies } from '@/lib/rateLimiter';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const rateLimit = checkRateLimit(request, 'user-role-patch', RateLimitPolicies.GENERAL_API);
    if (!rateLimit.isAllowed) return rateLimit.response!;

    const authUser = await getAuthUser(request);
    if (!authUser || !authUser.id) {
      return NextResponse.json({ error: 'অননুমোদিত প্রবেশ!' }, { status: 401 });
    }

    // শুধুমাত্র অ্যাডমিন ইউজাররাই রোল পরিবর্তন করতে পারবেন
    if (authUser.role !== 'admin') {
      return NextResponse.json(
        { error: 'শুধুমাত্র অ্যাডমিনরা ব্যবহারকারীর রোল পরিবর্তন করতে পারেন।' },
        { status: 403 }
      );
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'ভুল ব্যবহারকারী আইডি।' }, { status: 400 });
    }

    const body = await request.json();
    const { role } = body;

    const allowedRoles = ['admin', 'member', 'viewer'];
    if (!role || !allowedRoles.includes(role)) {
      return NextResponse.json(
        { error: 'অননুমোদিত রোল! রোল অবশ্যই admin, member বা viewer হতে হবে।' },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const targetUser = await User.findById(id);
    if (!targetUser) {
      return NextResponse.json({ error: 'ব্যবহারকারী পাওয়া যায়নি।' }, { status: 404 });
    }

    // সেফটি গার্ড: সিস্টেমের একমাত্র অ্যাডমিনকে ডিমোট করা যাবে না
    if (targetUser.role === 'admin' && role !== 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin' });
      if (adminCount <= 1) {
        return NextResponse.json(
          { error: 'সিস্টেমের একমাত্র অ্যাডমিনকে অন্য রোলে পরিবর্তন করা যাবে না।' },
          { status: 400 }
        );
      }
    }

    targetUser.role = role;
    await targetUser.save();

    return NextResponse.json({
      message: 'ব্যবহারকারীর রোল সফলভাবে পরিবর্তন করা হয়েছে!',
      user: {
        id: targetUser._id.toString(),
        _id: targetUser._id.toString(),
        name: targetUser.name,
        email: targetUser.email,
        role: targetUser.role,
      },
    });
  } catch (error: any) {
    console.error('[PATCH User Role Error]', error);
    return NextResponse.json(
      { error: error.message || 'ব্যবহারকারীর রোল পরিবর্তন করতে সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}
