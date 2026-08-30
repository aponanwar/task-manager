/**
 * Tasks API Route (GET & POST) - Dual Auth (JWT & Session) + Rate Limiter
 * ------------------------------------------------------------------------
 * বাংলা ব্যাখ্যা:
 * ১. Rate Limiter: অতিরিক্ত ট্রাফিক ও স্প্যামিং প্রতিরোধ করতে রেট লিমিট প্রযোজ্য।
 * ২. Dual Auth: Bearer JWT টোকেন অথবা ব্রাউজার সেশন কুকি দিয়ে ইউজার অথেনটিকেশন করে।
 * ৩. GET: সমস্ত টাস্ক ও লাইভ স্ট্যাটিস্টিক্স ফেচ করে।
 * ৪. POST: আপলোডার ট্রেস ও মাল্টি-অ্যাসাইনিসহ নতুন টাস্ক তৈরি করে।
 */

import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Task from '@/models/Task';
import User from '@/models/User';
import mongoose from 'mongoose';
import { getAuthUser } from '@/lib/authHelper';
import { checkRateLimit, RateLimitPolicies } from '@/lib/rateLimiter';

// ১. GET: টাস্ক লিস্ট ও সামগ্রিক পরিসংখ্যান
export async function GET(request: Request) {
  try {
    // রেট লিমিট যাচাই
    const rateLimit = checkRateLimit(request, 'tasks-get', RateLimitPolicies.GENERAL_API);
    if (!rateLimit.isAllowed) {
      return rateLimit.response!;
    }

    // ডুয়াল অথেনটিকেশন (JWT বা সেশন)
    const authUser = await getAuthUser(request);
    if (!authUser || !authUser.id) {
      return NextResponse.json({ error: 'অননুমোদিত প্রবেশ! অনুগ্রহ করে লগইন করুন বা ভ্যালিড Bearer টোকেন দিন।' }, { status: 401 });
    }

    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const filter = searchParams.get('filter') || 'all';
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');
    const station = searchParams.get('station');
    const search = searchParams.get('search');
    const sortBy = searchParams.get('sortBy') || 'newest';

    const query: any = {};
    const currentUserId = new mongoose.Types.ObjectId(authUser.id);

    if (filter === 'my') {
      query.userId = currentUserId;
    } else if (filter === 'assigned') {
      query['assignees.userId'] = currentUserId;
    }

    if (status && status !== 'all') {
      query.status = status;
    }

    if (priority && priority !== 'all') {
      query.priority = priority;
    }

    if (station && station !== 'all') {
      query.station = station;
    }

    if (search && search.trim() !== '') {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { uploaderName: searchRegex },
        { tags: searchRegex },
        { station: searchRegex },
      ];
    }

    let tasks = await Task.find(query).sort({ createdAt: -1 });

    // সর্টিং লজিক (Sort Option)
    const priorityWeight: Record<string, number> = {
      urgent: 4,
      high: 3,
      medium: 2,
      low: 1,
    };

    if (sortBy === 'oldest') {
      tasks = tasks.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    } else if (sortBy === 'due_asc') {
      tasks = tasks.sort((a, b) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      });
    } else if (sortBy === 'due_desc') {
      tasks = tasks.sort((a, b) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime();
      });
    } else if (sortBy === 'priority_desc') {
      tasks = tasks.sort((a, b) => (priorityWeight[b.priority] || 0) - (priorityWeight[a.priority] || 0));
    } else if (sortBy === 'priority_asc') {
      tasks = tasks.sort((a, b) => (priorityWeight[a.priority] || 0) - (priorityWeight[b.priority] || 0));
    } else if (sortBy === 'title_asc') {
      tasks = tasks.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'title_desc') {
      tasks = tasks.sort((a, b) => b.title.localeCompare(a.title));
    }

    const [total, pending, inProgress, inReview, completed, myTasks, assignedToMe] =
      await Promise.all([
        Task.countDocuments({}),
        Task.countDocuments({ status: 'pending' }),
        Task.countDocuments({ status: 'in_progress' }),
        Task.countDocuments({ status: 'in_review' }),
        Task.countDocuments({ status: 'completed' }),
        Task.countDocuments({ userId: currentUserId }),
        Task.countDocuments({ 'assignees.userId': currentUserId }),
      ]);

    const stats = {
      total,
      pending,
      in_progress: inProgress,
      in_review: inReview,
      completed,
      myTasks,
      assignedToMe,
    };

    return NextResponse.json({ tasks, stats });
  } catch (error: any) {
    console.error('[GET Tasks Error]', error);
    return NextResponse.json({ error: 'টাস্ক লোড করতে ব্যর্থ।' }, { status: 500 });
  }
}

// ২. POST: নতুন টাস্ক তৈরি করা
export async function POST(request: Request) {
  try {
    // রেট লিমিট যাচাই
    const rateLimit = checkRateLimit(request, 'tasks-post', RateLimitPolicies.GENERAL_API);
    if (!rateLimit.isAllowed) {
      return rateLimit.response!;
    }

    // ডুয়াল অথেনটিকেশন (JWT বা সেশন)
    const authUser = await getAuthUser(request);
    if (!authUser || !authUser.id) {
      return NextResponse.json({ error: 'অননুমোদিত প্রবেশ!' }, { status: 401 });
    }

    if (authUser.role === 'viewer') {
      return NextResponse.json(
        { error: 'রিড-অনলি (Viewer) অ্যাকাউন্টের টাস্ক তৈরি করার অনুমতি নেই।' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { title, description, status = 'pending', priority = 'medium', dueDate, imageUrl, station, tags = [], assigneeIds = [] } = body;

    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return NextResponse.json({ error: 'টাস্কের শিরোনাম বাধ্যতামূলক।' }, { status: 400 });
    }

    if (!station || typeof station !== 'string' || station.trim().length === 0) {
      return NextResponse.json({ error: 'মেট্রোরেল স্টেশন নির্বাচন করা বাধ্যতামূলক।' }, { status: 400 });
    }

    await connectToDatabase();

    let assigneesList: any[] = [];
    if (Array.isArray(assigneeIds) && assigneeIds.length > 0) {
      const validIds = assigneeIds.filter((id) => mongoose.Types.ObjectId.isValid(id));
      const users = await User.find({ _id: { $in: validIds } });
      assigneesList = users.map((u) => ({
        userId: u._id,
        name: u.name,
        email: u.email,
        image: u.image,
      }));
    }

    const newTask = await Task.create({
      title: title.trim(),
      description: description ? description.trim() : '',
      status,
      priority,
      dueDate: dueDate || null,
      imageUrl: imageUrl ? imageUrl.trim() : null,
      station: station.trim(),
      tags: Array.isArray(tags) ? tags.map((t: string) => t.trim()).filter(Boolean) : [],
      userId: new mongoose.Types.ObjectId(authUser.id),
      uploaderName: authUser.name || 'Anonymous User',
      uploaderEmail: authUser.email || '',
      uploaderImage: null,
      assignees: assigneesList,
      comments: [],
    });

    return NextResponse.json(
      {
        message: 'টাস্ক সফলভাবে তৈরি করা হয়েছে!',
        task: newTask,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('[POST Task Error]', error);
    return NextResponse.json({ error: 'টাস্ক তৈরিতে সমস্যা হয়েছে।' }, { status: 500 });
  }
}
