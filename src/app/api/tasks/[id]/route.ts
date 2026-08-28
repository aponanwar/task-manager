/**
 * Task Specific API Route (GET, PUT, PATCH, DELETE) - Raw PostgreSQL
 * ------------------------------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই এপিআই রুটটি নির্দিষ্ট আইডি যুক্ত একটি টাস্ক দেখা (GET), সম্পাদনা করা (PUT),
 * স্ট্যাটাস টগল করা (PATCH) এবং মুছে ফেলার (DELETE) জন্য ব্যবহৃত হয়।
 * - শুধুমাত্র সেই ইউজারই টাস্কটি মডিফাই করতে পারবে যেটির সে মালিক (WHERE id = $X AND user_id = $Y)।
 */

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query } from '@/lib/db';

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

// ১. GET: একটি নির্দিষ্ট টাস্ক নিয়ে আসা
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.id) {
      return NextResponse.json(
        { error: 'অননুমোদিত প্রবেশ!' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const taskId = parseInt(id, 10);
    const userId = parseInt(session.user.id, 10);

    const sql = `
      SELECT id, user_id, title, description, status, priority, 
             TO_CHAR(due_date, 'YYYY-MM-DD') as due_date, 
             created_at, updated_at
      FROM tasks 
      WHERE id = $1 AND user_id = $2 
      LIMIT 1;
    `;
    const result = await query(sql, [taskId, userId]);

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: 'টাস্কটি পাওয়া যায়নি।' },
        { status: 404 }
      );
    }

    return NextResponse.json({ task: result.rows[0] });
  } catch (error: any) {
    console.error('[GET Single Task Error]', error);
    return NextResponse.json(
      { error: 'টাস্ক তথ্য লোড করতে ব্যর্থ।' },
      { status: 500 }
    );
  }
}

// ২. PUT: সম্পূর্ণ টাস্ক আপডেট করা
export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.id) {
      return NextResponse.json(
        { error: 'অননুমোদিত প্রবেশ!' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const taskId = parseInt(id, 10);
    const userId = parseInt(session.user.id, 10);
    const body = await request.json();
    const { title, description, status, priority, due_date } = body;

    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return NextResponse.json(
        { error: 'টাস্কের শিরোনাম বাধ্যতামূলক।' },
        { status: 400 }
      );
    }

    // Raw SQL UPDATE কোয়েরি
    const updateSql = `
      UPDATE tasks 
      SET 
        title = $1,
        description = $2,
        status = $3,
        priority = $4,
        due_date = $5,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $6 AND user_id = $7
      RETURNING id, user_id, title, description, status, priority, 
                TO_CHAR(due_date, 'YYYY-MM-DD') as due_date, 
                created_at, updated_at;
    `;

    const result = await query(updateSql, [
      title.trim(),
      description !== undefined ? (description ? description.trim() : null) : null,
      status || 'pending',
      priority || 'medium',
      due_date || null,
      taskId,
      userId,
    ]);

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: 'টাস্ক পাওয়া যায়নি বা আপনার পরিবর্তন করার অনুমতি নেই।' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: 'টাস্ক সফলভাবে আপডেট হয়েছে!',
      task: result.rows[0],
    });
  } catch (error: any) {
    console.error('[PUT Task Error]', error);
    return NextResponse.json(
      { error: 'টাস্ক আপডেট করতে সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}

// ৩. PATCH: শুধুমাত্র স্ট্যাটাস পরিবর্তন (যেমন সম্পন্ন বা পেন্ডিং করা)
export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.id) {
      return NextResponse.json(
        { error: 'অননুমোদিত প্রবেশ!' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const taskId = parseInt(id, 10);
    const userId = parseInt(session.user.id, 10);
    const body = await request.json();
    const { status } = body;

    if (!status || !['pending', 'in_progress', 'completed'].includes(status)) {
      return NextResponse.json(
        { error: 'সঠিক স্ট্যাটাস প্রদান করুন (pending, in_progress, completed)।' },
        { status: 400 }
      );
    }

    const patchSql = `
      UPDATE tasks 
      SET status = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2 AND user_id = $3
      RETURNING id, user_id, title, description, status, priority, 
                TO_CHAR(due_date, 'YYYY-MM-DD') as due_date, 
                created_at, updated_at;
    `;

    const result = await query(patchSql, [status, taskId, userId]);

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: 'টাস্ক পাওয়া যায়নি।' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: 'টাস্কের স্ট্যাটাস আপডেট হয়েছে!',
      task: result.rows[0],
    });
  } catch (error: any) {
    console.error('[PATCH Task Error]', error);
    return NextResponse.json(
      { error: 'স্ট্যাটাস আপডেট করতে সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}

// ৪. DELETE: টাস্ক ডাটাবেজ থেকে মুছে ফেলা
export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.id) {
      return NextResponse.json(
        { error: 'অননুমোদিত প্রবেশ!' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const taskId = parseInt(id, 10);
    const userId = parseInt(session.user.id, 10);

    // Raw SQL DELETE কোয়েরি
    const deleteSql = `DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING id;`;
    const result = await query(deleteSql, [taskId, userId]);

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: 'টাস্ক পাওয়া যায়নি বা মুছে ফেলার অনুমতি নেই।' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: 'টাস্কটি সফলভাবে মুছে ফেলা হয়েছে!',
      deletedId: taskId,
    });
  } catch (error: any) {
    console.error('[DELETE Task Error]', error);
    return NextResponse.json(
      { error: 'টাস্ক মুছে ফেলতে সমস্যা হয়েছে।' },
      { status: 500 }
    );
  }
}
