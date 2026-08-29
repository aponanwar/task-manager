/**
 * High-Performance MongoDB Atlas Connection Utility (Vercel Serverless & Production Optimized)
 * ---------------------------------------------------------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই মডিউলটি Vercel Serverless Function এবং MongoDB Atlas-এর জন্য অপ্টিমাইজ করা হয়েছে।
 * Vercel-এ কোল্ড-স্টার্ট এবং কানেকশন ড্রপ সমস্যা সমাধানের জন্য:
 *
 * ১. bufferCommands: true (কানেকশন চলাকালীন কুয়েরি ফেইল হওয়া প্রতিরোধ করে)
 * ২. serverSelectionTimeoutMS: 15000 (Vercel থেকে Atlas-এর কোল্ড স্টার্ট হ্যান্ডশেক সাপোর্ট করতে ১৫ সেকেন্ড)
 * ৩. minPoolSize: 0 (সার্ভারলেস আইডল অবস্থায় Atlas ক্লাস্টারের কানেকশন রিলিজ করে লিমিট বাঁচায়)
 * ৪. maxPoolSize: 10 (সার্ভারলেস লিমিট প্রটেকশন)
 * ৫. globalThis ক্যাশ: ফাংশন পুনঃব্যবহার নিশ্চিত করে
 */

import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || '';

if (!MONGODB_URI) {
  console.warn(
    '⚠️ MONGODB_URI environment variable is missing! If deployed on Vercel, please add MONGODB_URI in Vercel Project Settings -> Environment Variables.'
  );
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  isListenersAttached: boolean;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

// Next.js hot-reload ও সার্ভারলেস রিউজের জন্য globalThis ক্যাশ
let cached: MongooseCache = globalThis.mongooseCache || {
  conn: null,
  promise: null,
  isListenersAttached: false,
};

if (!globalThis.mongooseCache) {
  globalThis.mongooseCache = cached;
}

/**
 * Vercel Serverless & MongoDB Atlas অপ্টিমাইজড অপশনস
 */
const MONGOOSE_OPTIONS: mongoose.ConnectOptions = {
  maxPoolSize: 10,                 // প্রতি সার্ভারলেস ইন্সট্যান্সে সর্বোচ্চ ১০টি কানেকশন
  minPoolSize: 0,                  // সার্ভারলেস আইডল হলে কানেকশন ছেড়ে দেবে
  maxIdleTimeMS: 20000,            // ২০ সেকেন্ড নিষ্ক্রিয় থাকলে ক্লাস্টার ফ্রি করবে
  serverSelectionTimeoutMS: 15000, // Vercel কোল্ড স্টার্টের জন্য ১৫ সেকেন্ড সময়সীমা
  connectTimeoutMS: 15000,         // কানেকশন টাইমআউট ১৫ সেকেন্ড
  socketTimeoutMS: 45000,          // ৪৫ সেকেন্ড পর ডেড সকেট রিলিজ
  bufferCommands: true,            // কানেকশন হ্যান্ডশেক চলাকালীন কুয়েরি বাফার করবে যাতে ক্র্যাশ না করে
};

/**
 * ডাটাবেজে সংযোগ স্থাপন বা ক্যাশড কানেকশন রিটার্ন করার মূল ফাংশন
 */
export async function connectToDatabase(): Promise<typeof mongoose> {
  // ১. অলরেডি সক্রিয় থাকলে সরাসরি রিটার্ন
  if (mongoose.connection.readyState === 1) {
    cached.conn = mongoose;
    return mongoose;
  }

  // ২. যদি কানেকশন বর্তমানে তৈরি হচ্ছে, চলমান প্রমিস রিটার্ন
  if (mongoose.connection.readyState === 2 && cached.promise) {
    return cached.promise;
  }

  // ৩. যদি কানেকশন ড্রপ হয়ে থাকে, ক্যাশ ক্লিয়ার করা
  if (mongoose.connection.readyState === 0 || mongoose.connection.readyState === 3) {
    cached.conn = null;
    cached.promise = null;
  }

  // ৪. যদি কোনো কানেকশন প্রমিস না থাকে
  if (!cached.promise) {
    const uri = process.env.MONGODB_URI || MONGODB_URI;

    if (!uri) {
      const errMsg =
        'MONGODB_URI is not defined! Please set MONGODB_URI in your Vercel Project Settings -> Environment Variables.';
      console.error('❌ [MongoDB Error]:', errMsg);
      throw new Error(errMsg);
    }

    cached.promise = mongoose
      .connect(uri, MONGOOSE_OPTIONS)
      .then((mongooseInstance) => {
        cached.conn = mongooseInstance;

        if (!cached.isListenersAttached) {
          mongoose.connection.on('disconnected', () => {
            console.warn('⚠️ MongoDB connection disconnected. Resetting cache.');
            cached.conn = null;
            cached.promise = null;
          });

          mongoose.connection.on('error', (err) => {
            console.error('❌ MongoDB connection error:', err.message);
            cached.conn = null;
            cached.promise = null;
          });

          cached.isListenersAttached = true;
        }

        return mongooseInstance;
      })
      .catch((err) => {
        console.error('❌ Failed to connect to MongoDB Atlas:', err.message);
        cached.conn = null;
        cached.promise = null;
        throw err;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.conn = null;
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}

/**
 * কানেকশন স্ট্যাটাস হেল্পার
 */
export function getDbConnectionStatus(): {
  isConnected: boolean;
  readyState: number;
  stateText: string;
} {
  const states = ['Disconnected', 'Connected', 'Connecting', 'Disconnecting'];
  const readyState = mongoose.connection.readyState;
  return {
    isConnected: readyState === 1,
    readyState,
    stateText: states[readyState] || 'Unknown',
  };
}

// গ্রেসফুল শাটডাউন
if (typeof process !== 'undefined') {
  const gracefulExit = async () => {
    try {
      if (mongoose.connection.readyState !== 0) {
        await mongoose.connection.close(false);
      }
    } catch (e) {
      // ignore
    }
  };

  process.once('SIGINT', gracefulExit);
  process.once('SIGTERM', gracefulExit);
}

export default connectToDatabase;
