/**
 * Tasks API Route (GET & POST) - Raw PostgreSQL
 * ---------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই এপিআই রুটটি ইউজারের সমস্ত টাস্ক ফেচ (GET) করা এবং নতুন টাস্ক তৈরি (POST) করার জন্য ব্যবহৃত হয়।
 * - শুধুমাত্র লগইন করা ইউজার নিজের টাস্ক দেখতে ও তৈরি করতে পারবে (user_id দিয়ে ফিল্টার করা)।
 * - কোনো ORM ব্যবহার করা হয়নি, সম্পূর্ণ Raw PostgreSQL কোয়েরি ব্যবহার করা হয়েছে।
 */

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query } from '@/lib/db';

// ১. GET: লগইন করা ইউজারের টাস্ক লিস্ট ও স্ট্যাটিস্টিক্স আনা
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.id) {
      return NextResponse.json(
        { error: 'অননুমোদিত প্রবেশ! অনুগ্রহ করে প্রথমে লগইন করুন।' },
        { status: 401 }
      );
    }

    const userId = parseInt(session.user.id, 10);
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');
    const search = searchParams.get('search');

    // ডাইনামিক SQL কোয়েরি তৈরি ($1, $2 প্যারামিটারাইজড)
    const conditions: string[] = ['user_id = $1'];
    const params: any[] = [userId];
    let paramIndex = 2;

    if (status && status !== 'all') {
      conditions.push(`status = $${paramIndex}`);
      params.push(status);
      paramIndex++;
    }

    if (priority && priority !== 'all') {
      conditions.push(`priority = $${paramIndex}`);
      params.push(priority);
      paramIndex++;
    }

    if (search && search.trim() !== '') {
      conditions.push(`(title ILIKE $${paramIndex} OR description ILIKE $${paramIndex})`);
      params.push(`%${search.trim()}%`);
      paramIndex++;
    }

    const whereClause = conditions.join(' AND ');
    const tasksSql = `
      SELECT id, user_id, title, description, status, priority, 
             TO_CHAR(due_date, 'YYYY-MM-DD') as due_date, 
             created_at, updated_at
      FROM tasks
      WHERE ${whereClause}
      ORDER BY created_at DESC;
    `;

    const tasksResult = await query(tasksSql, params);

    // টাস্কের পরিসংখ্যান বের করার জন্য Raw SQL কোয়েরি
    const statsSql = `
      SELECT 
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status = 'pending')::int AS pending,
        COUNT(*) FILTER (WHERE status = 'in_progress')::int AS in_progress,
        COUNT(*) FILTER (WHERE status = 'completed')::int AS completed
      FROM tasks
      WHERE user_id = $1;
    `;
    const statsResult = await query(statsSql, [userId]);
    const stats = statsResult.rows[0] || { total: 0, pending: 0, in_progress: 0, completed: 0 };

    return NextResponse.json({
      tasks: tasksResult.rows,
      stats,
    });
  } catch (error: any) {
    console.error('[GET Tasks Error]', error);
    return NextResponse.json(
      { error: 'টাস্ক লোড করতে সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}

// ২. POST: নতুন টাস্ক তৈরি করা
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.id) {
      return NextResponse.json(
        { error: 'অননুমোদিত প্রবেশ! অনুগ্রহ করে প্রথমে লগইন করুন।' },
        { status: 401 }
      );
    }

    const userId = parseInt(session.user.id, 10);
    const body = await request.json();
    const { title, description, status = 'pending', priority = 'medium', due_date } = body;

    // ভ্যালিডেশন
    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return NextResponse.json(
        { error: 'টাস্কের শিরোনাম (Title) বাধ্যতামূলক।' },
        { status: 400 }
      );
    }

    // Raw SQL INSERT কোয়েরি
    const insertSql = `
      INSERT INTO tasks (user_id, title, description, status, priority, due_date)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, user_id, title, description, status, priority, 
                TO_CHAR(due_date, 'YYYY-MM-DD') as due_date, 
                created_at, updated_at;
    `;

    const result = await query(insertSql, [
      userId,
      title.trim(),
      description ? description.trim() : null,
      status,
      priority,
      due_date ? due_date : null,
    ]);

    const newTask = result.rows[0];

    return NextResponse.json(
      {
        message: 'টাস্ক সফলভাবে তৈরি করা হয়েছে!',
        task: newTask,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('[POST Task Error]', error);
    return NextResponse.json(
      { error: 'নতুন টাস্ক তৈরিতে সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}
