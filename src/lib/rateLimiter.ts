/**
 * Rate Limiter Utility (Sliding Window Algorithm)
 * -----------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই মডিউলটি ব্রুট-ফোর্স (Brute-force) এবং স্প্যাম রিকোয়েস্ট থেকে সিস্টেমকে রক্ষা করে।
 * ক্লায়েন্টের আইপি (IP) বা ইউজার আইডির ভিত্তিতে নির্দিষ্ট সময়সীমায় সর্বোচ্চ কতটি
 * রিকোয়েস্ট পাঠানো যাবে তা নিয়ন্ত্রণ করা হয়। সীমা অতিক্রম করলে HTTP 429 (Too Many Requests)
 * স্ট্যাটাস কোড ও 'Retry-After' হেডারসহ রেসপন্স পাঠানো হয়।
 */

import { NextResponse } from 'next/server';

interface RateLimitRecord {
  timestamps: number[];
}

// ইন-মেমোরি ক্যাশ স্টোর
const rateLimitStore = new Map<string, RateLimitRecord>();

// প্রতি ১০ মিনিট পর পর মেমোরি পরিষ্কার করা (মেমোরি লিক রোধ করতে)
setInterval(() => {
  const now = Date.now();
  for (const [key, record] of rateLimitStore.entries()) {
    // ১ ঘণ্টার চেয়ে পুরাতন এন্ট্রি মুছে ফেলা
    record.timestamps = record.timestamps.filter((time) => now - time < 3600000);
    if (record.timestamps.length === 0) {
      rateLimitStore.delete(key);
    }
  }
}, 600000);

export interface RateLimitOptions {
  windowMs: number; // সময়সীমা (মিলিসেকেন্ডে, যেমন: ১৫ মিনিট = 900000ms)
  max: number;      // ঐ সময়ে সর্বোচ্চ অনুমোদিত রিকোয়েস্ট সংখ্যা
  message?: string; // এরর মেসেজ
}

/**
 * ক্লায়েন্টের আইপি এড্রেস বের করার হেল্পার
 */
export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    return forwardedFor.split(',')[0].trim();
  }
  const realIp = request.headers.get('x-real-ip');
  if (realIp) {
    return realIp.trim();
  }
  return '127.0.0.1';
}

/**
 * রেট লিমিট যাচাইকরণ ফাংশন
 * @param request HTTP রিকোয়েস্ট অবজেক্ট
 * @param prefix লিমিটারের ইউনিক নাম (যেমন: 'auth-otp', 'tasks-api')
 * @param options windowMs ও max কনফিগারেশন
 */
export function checkRateLimit(
  request: Request,
  prefix: string,
  options: RateLimitOptions
): { isAllowed: boolean; remaining: number; resetTime: number; response?: NextResponse } {
  const ip = getClientIp(request);
  const key = `${prefix}:${ip}`;
  const now = Date.now();
  const windowStart = now - options.windowMs;

  let record = rateLimitStore.get(key);
  if (!record) {
    record = { timestamps: [] };
    rateLimitStore.set(key, record);
  }

  // কারেন্ট উইন্ডোর ভিতরের রিকোয়েস্টগুলো রাখা
  record.timestamps = record.timestamps.filter((time) => time > windowStart);

  if (record.timestamps.length >= options.max) {
    // লিমিট অতিক্রান্ত হয়েছে!
    const earliestTime = record.timestamps[0];
    const resetTime = Math.ceil((earliestTime + options.windowMs - now) / 1000); // সেকেন্ডে

    const response = NextResponse.json(
      {
        error:
          options.message ||
          `অনেক বেশি রিকোয়েস্ট পাঠানো হয়েছে! অনুগ্রহ করে ${resetTime} সেকেন্ড পর আবার চেষ্টা করুন। (Too Many Requests)`,
      },
      {
        status: 429,
        headers: {
          'Retry-After': resetTime.toString(),
          'X-RateLimit-Limit': options.max.toString(),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': (now + resetTime * 1000).toString(),
        },
      }
    );

    return {
      isAllowed: false,
      remaining: 0,
      resetTime,
      response,
    };
  }

  // রিকোয়েস্ট টাইমস্ট্যাম্প যোগ করা
  record.timestamps.push(now);
  const remaining = options.max - record.timestamps.length;

  return {
    isAllowed: true,
    remaining,
    resetTime: Math.ceil(options.windowMs / 1000),
  };
}

// পূর্বে নির্ধারিত রেট লিমিট পলিসি
export const RateLimitPolicies = {
  // ওটিপি বা পাসওয়ার্ড রিসেট: ১৫ মিনিটে সর্বোচ্চ ৫ বার
  OTP_PASSWORD_RESET: {
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: 'পাসওয়ার্ড রিসেট ওটিপির সীমা অতিক্রম করেছে! ১৫ মিনিট পর আবার চেষ্টা করুন।',
  },
  // সাইনআপ: ১ ঘণ্টায় সর্বোচ্চ ১০ বার
  SIGNUP: {
    windowMs: 60 * 60 * 1000,
    max: 10,
    message: 'রেজিস্ট্রেশনের সীমা অতিক্রম করেছে! ১ ঘণ্টা পর আবার চেষ্টা করুন।',
  },
  // সাধারণ API কল: ১ মিনিটে সর্বোচ্চ ৬০ বার
  GENERAL_API: {
    windowMs: 60 * 1000,
    max: 60,
    message: 'খুব দ্রুত রিকোয়েস্ট পাঠানো হচ্ছে! অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন।',
  },
};
