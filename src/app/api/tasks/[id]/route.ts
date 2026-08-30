/**
 * Task Details, Update, Delete API Route (JWT/Session Dual Auth + Rate Limiter)
 * ------------------------------------------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই এপিআই রুটটিতে রেট লিমিটিং ও JWT/সেশন ভেরিফিকেশনসহ টাস্ক ফেচ, এডিট,
 * স্ট্যাটাস টগল এবং ডিলিট অপারেশন পরিচালিত হয়।
 */

import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Task from '@/models/Task';
import User from '@/models/User';
import mongoose from 'mongoose';
import { getAuthUser } from '@/lib/authHelper';
import { checkRateLimit, RateLimitPolicies } from '@/lib/rateLimiter';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// ১. GET: নির্দিষ্ট টাস্ক ফেচ
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const rateLimit = checkRateLimit(request, 'task-single-get', RateLimitPolicies.GENERAL_API);
    if (!rateLimit.isAllowed) return rateLimit.response!;

    const authUser = await getAuthUser(request);
    if (!authUser || !authUser.id) {
      return NextResponse.json({ error: 'অননুমোদিত প্রবেশ!' }, { status: 401 });
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'ভুল টাস্ক আইডি!' }, { status: 400 });
    }

    await connectToDatabase();
    const task = await Task.findById(id);

    if (!task) {
      return NextResponse.json({ error: 'টাস্কটি পাওয়া যায়নি।' }, { status: 404 });
    }

    return NextResponse.json({ task });
  } catch (error: any) {
    console.error('[GET Single Task Error]', error);
    return NextResponse.json({ error: 'টাস্ক লোড করতে ব্যর্থ।' }, { status: 500 });
  }
}

// ২. PUT: সম্পূর্ণ টাস্ক আপডেট
export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const rateLimit = checkRateLimit(request, 'task-single-put', RateLimitPolicies.GENERAL_API);
    if (!rateLimit.isAllowed) return rateLimit.response!;

    const authUser = await getAuthUser(request);
    if (!authUser || !authUser.id) {
      return NextResponse.json({ error: 'অননুমোদিত প্রবেশ!' }, { status: 401 });
    }

    if (authUser.role === 'viewer') {
      return NextResponse.json({ error: 'রিড-অনলি একাউন্টের পরিবর্তনের অনুমতি নেই।' }, { status: 403 });
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'ভুল টাস্ক আইডি!' }, { status: 400 });
    }

    await connectToDatabase();
    const task = await Task.findById(id);

    if (!task) {
      return NextResponse.json({ error: 'টাস্কটি পাওয়া যায়নি।' }, { status: 404 });
    }

    const isOwner = task.userId.toString() === authUser.id;
    const isAdmin = authUser.role === 'admin';
    const isAssignee = task.assignees.some((a) => a.userId.toString() === authUser.id);

    if (!isAdmin && !isOwner && !isAssignee) {
      return NextResponse.json(
        { error: 'আপনার এই টাস্কটি সম্পাদনা করার অনুমতি নেই।' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { title, description, status, priority, dueDate, imageUrl, station, tags, assigneeIds } = body;

    if (title !== undefined) {
      if (!title || typeof title !== 'string' || title.trim().length === 0) {
        return NextResponse.json({ error: 'টাস্কের শিরোনাম বাধ্যতামূলক।' }, { status: 400 });
      }
      task.title = title.trim();
    }

    if (description !== undefined) task.description = description ? description.trim() : '';
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate || null;
    if (imageUrl !== undefined) task.imageUrl = imageUrl ? imageUrl.trim() : null;
    if (station !== undefined) {
      if (!station || typeof station !== 'string' || station.trim().length === 0) {
        return NextResponse.json({ error: 'মেট্রোরেল স্টেশন নির্বাচন করা বাধ্যতামূলক।' }, { status: 400 });
      }
      task.station = station.trim();
    }
    if (tags !== undefined && Array.isArray(tags)) task.tags = tags;

    if (assigneeIds !== undefined && (isAdmin || isOwner)) {
      const validIds = assigneeIds.filter((assigneeId: string) => mongoose.Types.ObjectId.isValid(assigneeId));
      const users = await User.find({ _id: { $in: validIds } });
      task.assignees = users.map((u) => ({
        userId: u._id,
        name: u.name,
        email: u.email,
        image: u.image,
      }));
    }

    await task.save();

    return NextResponse.json({
      message: 'টাস্ক সফলভাবে আপডেট করা হয়েছে!',
      task,
    });
  } catch (error: any) {
    console.error('[PUT Task Error]', error);
    return NextResponse.json({ error: 'টাস্ক আপডেট করতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}

// ৩. PATCH: দ্রুত স্ট্যাটাস পরিবর্তন
export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const rateLimit = checkRateLimit(request, 'task-single-patch', RateLimitPolicies.GENERAL_API);
    if (!rateLimit.isAllowed) return rateLimit.response!;

    const authUser = await getAuthUser(request);
    if (!authUser || !authUser.id) {
      return NextResponse.json({ error: 'অননুমোদিত প্রবেশ!' }, { status: 401 });
    }

    if (authUser.role === 'viewer') {
      return NextResponse.json({ error: 'রিড-অনলি একাউন্টের অনুমতি নেই।' }, { status: 403 });
    }

    const { id } = await params;
    await connectToDatabase();
    const task = await Task.findById(id);

    if (!task) {
      return NextResponse.json({ error: 'টাস্কটি পাওয়া যায়নি।' }, { status: 404 });
    }

    const isOwner = task.userId.toString() === authUser.id;
    const isAdmin = authUser.role === 'admin';
    const isAssignee = task.assignees.some((a) => a.userId.toString() === authUser.id);

    if (!isAdmin && !isOwner && !isAssignee) {
      return NextResponse.json({ error: 'স্ট্যাটাস পরিবর্তনের অনুমতি নেই।' }, { status: 403 });
    }

    const body = await request.json();
    const { status } = body;

    if (!status || !['pending', 'in_progress', 'in_review', 'completed'].includes(status)) {
      return NextResponse.json({ error: 'সঠিক স্ট্যাটাস প্রদান করুন।' }, { status: 400 });
    }

    task.status = status;
    await task.save();

    return NextResponse.json({
      message: 'স্ট্যাটাস আপডেট সফল হয়েছে!',
      task,
    });
  } catch (error: any) {
    console.error('[PATCH Task Error]', error);
    return NextResponse.json({ error: 'স্ট্যাটাস পরিবর্তনে সমস্যা হয়েছে।' }, { status: 500 });
  }
}

// ৪. DELETE: টাস্ক মুছে ফেলা (শুধুমাত্র Admin অথবা মূল মালিক)
export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const rateLimit = checkRateLimit(request, 'task-single-delete', RateLimitPolicies.GENERAL_API);
    if (!rateLimit.isAllowed) return rateLimit.response!;

    const authUser = await getAuthUser(request);
    if (!authUser || !authUser.id) {
      return NextResponse.json({ error: 'অননুমোদিত প্রবেশ!' }, { status: 401 });
    }

    const { id } = await params;
    await connectToDatabase();
    const task = await Task.findById(id);

    if (!task) {
      return NextResponse.json({ error: 'টাস্ক পাওয়া যায়নি।' }, { status: 404 });
    }

    const isOwner = task.userId.toString() === authUser.id;
    const isAdmin = authUser.role === 'admin';

    if (!isAdmin && !isOwner) {
      return NextResponse.json(
        { error: 'আপনার এই টাস্কটি মুছে ফেলার অধিকার নেই। শুধুমাত্র এডমিন অথবা যিনি তৈরি করেছেন তিনি মুছতে পারবেন।' },
        { status: 403 }
      );
    }

    await Task.findByIdAndDelete(id);

    return NextResponse.json({
      message: 'টাস্কটি সফলভাবে মুছে ফেলা হয়েছে!',
      deletedId: id,
    });
  } catch (error: any) {
    console.error('[DELETE Task Error]', error);
    return NextResponse.json({ error: 'টাস্ক মুছে ফেলতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}
