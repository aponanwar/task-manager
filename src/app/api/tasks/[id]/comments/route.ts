/**
 * Task Comments & @Mentions API Route (Dual Auth + Rate Limiter)
 * ---------------------------------------------------------------
 * বাংলা ব্যাখ্যা:
 * কমেন্ট ও টিম মেনশন যুক্ত করার এই রুটে স্প্যাম কমেন্ট রোধ করতে রেট লিমিট
 * এবং Bearer JWT ও কুকি সেশন উভয় অথেনটিকেশন সমর্থিত।
 */

import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Task from '@/models/Task';
import mongoose from 'mongoose';
import { getAuthUser } from '@/lib/authHelper';
import { checkRateLimit, RateLimitPolicies } from '@/lib/rateLimiter';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const rateLimit = checkRateLimit(request, 'task-comments', RateLimitPolicies.GENERAL_API);
    if (!rateLimit.isAllowed) return rateLimit.response!;

    const authUser = await getAuthUser(request);
    if (!authUser || !authUser.id) {
      return NextResponse.json({ error: 'অননুমোদিত প্রবেশ!' }, { status: 401 });
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'ভুল টাস্ক আইডি!' }, { status: 400 });
    }

    const body = await request.json();
    const { text } = body;

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return NextResponse.json({ error: 'মন্তব্যের বিবরণ প্রদান করা আবশ্যক।' }, { status: 400 });
    }

    await connectToDatabase();
    const task = await Task.findById(id);

    if (!task) {
      return NextResponse.json({ error: 'টাস্কটি পাওয়া যায়নি।' }, { status: 404 });
    }

    const mentionRegex = /@([a-zA-Z0-9_\u0980-\u09FF.-]+)/g;
    const matches = text.match(mentionRegex) || [];
    const mentions = matches.map((m) => m.substring(1));

    const newComment = {
      userId: new mongoose.Types.ObjectId(authUser.id),
      userName: authUser.name || 'Anonymous',
      userImage: null,
      text: text.trim(),
      mentions,
      createdAt: new Date(),
    };

    task.comments.push(newComment as any);
    await task.save();

    return NextResponse.json({
      message: 'মন্তব্য সফলভাবে যুক্ত হয়েছে!',
      comment: newComment,
      task,
    });
  } catch (error: any) {
    console.error('[Comment API Error]', error);
    return NextResponse.json({ error: 'মন্তব্য যুক্ত করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}
