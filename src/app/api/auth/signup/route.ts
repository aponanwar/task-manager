/**
 * User Signup API Route (Raw PostgreSQL)
 * ---------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই এপিআই রুটটি নতুন ব্যবহারকারী রেজিস্ট্রেশন করার জন্য ব্যবহৃত হয়।
 * ১. ইনপুট ভ্যালিডেশন করে (নাম, ইমেইল, পাসওয়ার্ড)।
 * ২. Raw SQL দিয়ে চেক করে যে ইমেইলটি আগেই ব্যবহার হয়েছে কি না।
 * ৩. 'bcryptjs' দিয়ে পাসওয়ার্ড নিরাপদভাবে হ্যাশ (Hash) করে।
 * ৪. Raw SQL INSERT কোয়েরি চালিয়ে ডাটাবেজে ইউজার সংরক্ষণ করে।
 */

import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { query } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, password } = body;

    // ১. ইনপুট ভ্যালিডেশন
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        { error: 'অনুগ্রহ করে আপনার নাম প্রদান করুন।' },
        { status: 400 }
      );
    }

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json(
        { error: 'একটি সঠিক ইমেইল ঠিকানা প্রদান করুন।' },
        { status: 400 }
      );
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return NextResponse.json(
        { error: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' },
        { status: 400 }
      );
    }

    const cleanEmail = email.toLowerCase().trim();
    const cleanName = name.trim();

    // ২. ইমেইল পূর্বে ব্যবহার হয়েছে কি না তা Raw SQL দিয়ে চেক
    const checkUserSql = `SELECT id FROM users WHERE email = $1 LIMIT 1;`;
    const existingUser = await query(checkUserSql, [cleanEmail]);

    if (existingUser.rowCount && existingUser.rowCount > 0) {
      return NextResponse.json(
        { error: 'এই ইমেইলটি দিয়ে ইতিমধ্যে একটি একাউন্ট খোলা হয়েছে।' },
        { status: 409 }
      );
    }

    // ৩. পাসওয়ার্ড হ্যাশ করা (Security Salt Rounds = 10)
    const hashedPassword = await bcrypt.hash(password, 10);

    // ৪. Raw SQL INSERT কোয়েরি দিয়ে নতুন ইউজার সংরক্ষণ
    const insertSql = `
      INSERT INTO users (name, email, password)
      VALUES ($1, $2, $3)
      RETURNING id, name, email, created_at;
    `;
    const result = await query(insertSql, [cleanName, cleanEmail, hashedPassword]);
    const newUser = result.rows[0];

    return NextResponse.json(
      {
        message: 'একাউন্ট সফলভাবে তৈরি হয়েছে! এখন লগইন করুন।',
        user: newUser,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('[Signup API Error]', error);
    return NextResponse.json(
      { error: 'সার্ভারে সমস্যা হয়েছে। অনুগ্রহ করে পরে আবার চেষ্টা করুন।' },
      { status: 500 }
    );
  }
}
