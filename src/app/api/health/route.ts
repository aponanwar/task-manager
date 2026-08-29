/**
 * Vercel Deployment Health & Diagnostic API Route
 * ------------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই এপিআই রুটটি Vercel-এ ডিপ্লয় করার পর ডাটাবেজ কানেকশন, এনভায়রনমেন্ট
 * ভ্যারিয়েবল এবং সার্ভারলেস ফাংশনের স্বাস্থ্য পরীক্ষা করার জন্য ব্যবহৃত হয়।
 * ভিজিট করুন: /api/health
 */

import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectToDatabase, { getDbConnectionStatus } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

export async function GET() {
  const startTime = Date.now();
  const checks: Record<string, any> = {
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    vercelRegion: process.env.VERCEL_REGION || 'local',
    variables: {
      hasMongodbUri: !!process.env.MONGODB_URI,
      hasNextauthSecret: !!process.env.NEXTAUTH_SECRET,
      hasNextauthUrl: !!process.env.NEXTAUTH_URL,
      hasJwtSecret: !!process.env.JWT_SECRET,
    },
  };

  try {
    if (!process.env.MONGODB_URI) {
      return NextResponse.json(
        {
          status: 'error',
          message: 'MONGODB_URI is missing from Vercel Environment Variables!',
          troubleshooting: [
            '1. Go to Vercel Dashboard -> Your Project -> Settings -> Environment Variables.',
            '2. Add MONGODB_URI with your MongoDB Atlas connection string.',
            '3. Redeploy your project.',
          ],
          ...checks,
        },
        { status: 500 }
      );
    }

    await connectToDatabase();
    const latency = Date.now() - startTime;
    const dbStatus = getDbConnectionStatus();

    // কালেকশন কাউন্ট টেস্ট
    const collections = await mongoose.connection.db?.listCollections().toArray();

    return NextResponse.json({
      status: 'healthy',
      message: '✅ Server and MongoDB Atlas connected successfully on Vercel!',
      latency: `${latency}ms`,
      database: {
        name: mongoose.connection.name,
        state: dbStatus.stateText,
        collectionsCount: collections?.length || 0,
      },
      ...checks,
    });
  } catch (error: any) {
    const isWhitelistIssue =
      error.name === 'MongooseServerSelectionError' ||
      error.message?.includes('timed out') ||
      error.message?.includes('whitelist');

    return NextResponse.json(
      {
        status: 'unhealthy',
        message: '❌ Database connection failed on Vercel.',
        error: error.message,
        probableCause: isWhitelistIssue
          ? 'MongoDB Atlas Network Access does not allow Vercel IPs.'
          : 'Invalid connection string or credentials.',
        troubleshooting: [
          '1. Log into cloud.mongodb.com (MongoDB Atlas).',
          '2. Click "Network Access" under Security in the left sidebar.',
          '3. Click "Add IP Address" and choose "ALLOW ACCESS FROM ANYWHERE" (IP: 0.0.0.0/0).',
          '4. Ensure Database Access user password in MONGODB_URI is correct.',
          '5. Verify MONGODB_URI in Vercel Project Settings > Environment Variables.',
        ],
        ...checks,
      },
      { status: 503 }
    );
  }
}
