/**
 * NextAuth Configuration File (MongoDB Mongoose Edition)
 * ------------------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই ফাইলে MongoDB ডাটাবেজ ব্যবহার করে NextAuth কনফিগারেশন করা হয়েছে।
 * ১. CredentialsProvider: ইমেইল এবং পাসওয়ার্ড দিয়ে লগইন ও bcryptjs দিয়ে পাসওয়ার্ড ভেরিফিকেশন।
 * ২. GoogleProvider: গুগল ও-অথ দিয়ে লগইন; ইউজার না থাকলে স্বয়ংক্রিয়ভাবে MongoDB তে তৈরি করা।
 * ৩. RBAC: ইউজারের রোল (admin, member, viewer) সেশনে পাস করা হয়।
 */

import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import bcrypt from 'bcryptjs';
import connectToDatabase from './mongodb';
import User from '@/models/User';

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
          throw new Error('দয়া করে ইমেইল এবং পাসওয়ার্ড উভয়ই প্রদান করুন।');
        }

        await connectToDatabase();

        const cleanEmail = credentials.email.toLowerCase().trim();
        const user = await User.findOne({ email: cleanEmail });

        if (!user) {
          throw new Error('এই ইমেইলে কোনো একাউন্ট পাওয়া যায়নি।');
        }

        if (!user.password) {
          throw new Error('অনুগ্রহ করে গুগল লগইন বাটন ব্যবহার করুন।');
        }

        const isPasswordValid = await bcrypt.compare(credentials.password, user.password);
        if (!isPasswordValid) {
          throw new Error('পাসওয়ার্ডটি ভুল হয়েছে।');
        }

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role || 'member',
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
    // গুগল সাইনইন হলে ইউজারের তথ্য MongoDB তে সংরক্ষণ বা ফেচ করা
    async signIn({ user, account }) {
      if (account?.provider === 'google' && user.email) {
        try {
          await connectToDatabase();
          const cleanEmail = user.email.toLowerCase().trim();
          let existingUser = await User.findOne({ email: cleanEmail });

          if (!existingUser) {
            // ডাটাবেজের প্রথম ইউজার স্বয়ংক্রিয়ভাবে admin হতে পারে, অন্যরা member
            const totalUsers = await User.countDocuments();
            const role = totalUsers === 0 ? 'admin' : 'member';

            existingUser = await User.create({
              name: user.name || 'Google User',
              email: cleanEmail,
              image: user.image || null,
              role,
            });
          }

          user.id = existingUser._id.toString();
          user.role = existingUser.role;
          return true;
        } catch (error) {
          console.error('[Google SignIn Error]', error);
          return false;
        }
      }
      return true;
    },

    // JWT টোকেনে ইউজারের MongoDB ID এবং Role যুক্ত করা
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      } else if (!token.id && token.email) {
        await connectToDatabase();
        const dbUser = await User.findOne({ email: token.email });
        if (dbUser) {
          token.id = dbUser._id.toString();
          token.role = dbUser.role;
        }
      }
      return token;
    },

    // ক্লায়েন্ট সেশনে ইউজারের ID এবং Role পাঠানো
    async session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = token.id as string;
        session.user.role = (token.role as any) || 'member';
      }
      return session;
    },
  },

  secret: process.env.NEXTAUTH_SECRET || 'fallback_secret_task_manager_123',
};
