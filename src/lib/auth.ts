/**
 * NextAuth Configuration File (Authentication Setup)
 * --------------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই ফাইলে NextAuth এর অথেনটিকেশন কনফিগারেশন করা হয়েছে।
 * এখানে দুইটি প্রভাইডার রয়েছে:
 * ১. CredentialsProvider: নিজস্ব ইমেইল এবং পাসওয়ার্ড দিয়ে লগইন।
 *    - এখানে Raw PostgreSQL কোয়েরি চালিয়ে ইউজার ডাটা আনা হয় এবং bcryptjs দিয়ে পাসওয়ার্ড যাচাই করা হয়।
 * ২. GoogleProvider: Google একাউন্ট দিয়ে এক ক্লিকে লগইন।
 *    - গুগল লগইন সফল হলে ডাটাবেজে ইউজার না থাকলে স্বয়ংক্রিয়ভাবে নতুন ইউজার তৈরি (INSERT) করা হয়।
 */

import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import bcrypt from 'bcryptjs';
import { query } from './db';

export const authOptions: NextAuthOptions = {
  providers: [
    // ১. কাস্টম ইমেইল ও পাসওয়ার্ড লগইন
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('দয়া করে ইমেইল এবং পাসওয়ার্ড প্রদান করুন।');
        }

        // Raw SQL কোয়েরি দিয়ে ইউজার সার্চ করা ($1 প্যারামিটার ব্যবহার করা হয়েছে নিরাপদ রাখতে)
        const sql = `SELECT * FROM users WHERE email = $1 LIMIT 1;`;
        const result = await query(sql, [credentials.email.toLowerCase().trim()]);

        if (result.rowCount === 0) {
          throw new Error('এই ইমেইলে কোনো একাউন্ট পাওয়া যায়নি।');
        }

        const user = result.rows[0];

        // গুগল দিয়ে সাইন আপ করা একাউন্টে পাসওয়ার্ড নাও থাকতে পারে
        if (!user.password) {
          throw new Error('অনুগ্রহ করে গুগল লগইন বাটন ব্যবহার করুন।');
        }

        // পাসওয়ার্ড হ্যাশ মিলিয়ে দেখা
        const isPasswordValid = await bcrypt.compare(credentials.password, user.password);
        if (!isPasswordValid) {
          throw new Error('পাসওয়ার্ডটি ভুল হয়েছে।');
        }

        // সফল লগইন হলে ইউজার অবজেক্ট রিটার্ন করা
        return {
          id: user.id.toString(),
          name: user.name,
          email: user.email,
          image: user.image,
        };
      },
    }),

    // ২. গুগল ও-অথ লগইন
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    }),
  ],

  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // ৩০ দিন
  },

  pages: {
    signIn: '/login',
    error: '/login',
  },

  callbacks: {
    // গুগল সাইনইন হলে ইউজারের তথ্য ডাটাবেজে সেভ বা আপডেট করা
    async signIn({ user, account }) {
      if (account?.provider === 'google' && user.email) {
        try {
          const userEmail = user.email.toLowerCase().trim();
          // ডাটাবেসে ইউজার আছে কি না চেক
          const checkUser = await query(`SELECT * FROM users WHERE email = $1 LIMIT 1;`, [userEmail]);

          if (checkUser.rowCount === 0) {
            // নতুন গুগল ইউজার তৈরি করা (Raw SQL INSERT)
            const insertSql = `
              INSERT INTO users (name, email, image)
              VALUES ($1, $2, $3)
              RETURNING id;
            `;
            const newUser = await query(insertSql, [
              user.name || 'Google User',
              userEmail,
              user.image || null,
            ]);
            user.id = newUser.rows[0].id.toString();
          } else {
            user.id = checkUser.rows[0].id.toString();
          }
          return true;
        } catch (error) {
          console.error('[Google SignIn Error]', error);
          return false;
        }
      }
      return true;
    },

    // JWT টোকেনে ইউজারের ডাটাবেজ ID যুক্ত করা
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      } else if (!token.id && token.email) {
        // যদি পূর্বে id সেট না থাকে তবে ইমেইল দিয়ে ডাটাবেজ থেকে id নিয়ে আসা
        const res = await query(`SELECT id FROM users WHERE email = $1 LIMIT 1;`, [token.email]);
        if (res.rowCount && res.rowCount > 0) {
          token.id = res.rows[0].id.toString();
        }
      }
      return token;
    },

    // ক্লায়েন্ট সেশনে ইউজারের ID পাঠানো
    async session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },

  secret: process.env.NEXTAUTH_SECRET || 'fallback_secret_task_manager_123',
};
