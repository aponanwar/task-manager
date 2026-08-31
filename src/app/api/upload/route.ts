/**
 * Image Upload API Route (Cloudinary)
 * -----------------------------------
 * বাংলা ব্যাখ্যা:
 * এই এপিআই রুটটির মাধ্যমে ইউজার টাস্কের জন্য ছবি আপলোড করতে পারেন।
 * আপলোডকৃত ছবিটি সরাসরি Cloudinary ক্লাউড স্টোরেজ সার্ভারে জমা হয়
 * এবং ক্লাউডিনারি থেকে প্রাপ্ত স্থায়ী সিকিউর ইউআরএল (secure_url) ফেরত পাঠানো হয়।
 */

import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getAuthUser } from '@/lib/authHelper';
import { checkRateLimit, RateLimitPolicies } from '@/lib/rateLimiter';

export async function POST(request: Request) {
  try {
    // ১. রেট লিমিট যাচাই
    const rateLimit = checkRateLimit(request, 'upload-post', RateLimitPolicies.GENERAL_API);
    if (!rateLimit.isAllowed) {
      return rateLimit.response!;
    }

    // ২. ডুয়াল অথেনটিকেশন যাচাই
    const authUser = await getAuthUser(request);
    if (!authUser || !authUser.id) {
      return NextResponse.json(
        { error: 'অননুমোদিত প্রবেশ! ছবি আপলোড করতে লগইন করুন।' },
        { status: 401 }
      );
    }

    if (authUser.role === 'viewer') {
      return NextResponse.json(
        { error: 'রিড-অনলি (Viewer) অ্যাকাউন্টের ছবি আপলোড করার অনুমতি নেই।' },
        { status: 403 }
      );
    }

    // ৩. ক্লাউডিনারি কনফিগারেশন চেক
    let cloudName = process.env.CLOUDINARY_CLOUD_NAME || '';
    let apiKey = process.env.CLOUDINARY_API_KEY || '';
    let apiSecret = process.env.CLOUDINARY_API_SECRET || '';
    const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET || '';

    // যদি CLOUDINARY_URL দেওয়া থাকে
    if ((!cloudName || !apiKey || !apiSecret) && process.env.CLOUDINARY_URL) {
      try {
        const parsed = new URL(process.env.CLOUDINARY_URL);
        cloudName = parsed.hostname;
        apiKey = parsed.username;
        apiSecret = parsed.password;
      } catch (err) {
        console.error('Failed to parse CLOUDINARY_URL:', err);
      }
    }

    if (!cloudName) {
      return NextResponse.json(
        {
          error:
            'Cloudinary কনফিগারেশন পাওয়া যায়নি। অনুগ্রহ করে .env.local ফাইলে CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, এবং CLOUDINARY_API_SECRET যুক্ত করুন।',
        },
        { status: 500 }
      );
    }

    // ৪. ফাইল রিড ও ভ্যালিডেশন
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'কোনো ছবি নির্বাচন করা হয়নি।' }, { status: 400 });
    }

    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ error: 'শুধুমাত্র ইমেজ ফাইল আপলোড করা যাবে।' }, { status: 400 });
    }

    // সর্বোচ্চ সাইজ: ৫MB
    const MAX_SIZE = 5 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: 'ছবির সাইজ সর্বোচ্চ ৫MB হতে পারবে।' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64Data = `data:${file.type};base64,${buffer.toString('base64')}`;

    // ৫. ক্লাউডিনারি এপিআই-এ আপলোড রিকোয়েস্ট তৈরি
    const cloudinaryFormData = new FormData();
    cloudinaryFormData.append('file', base64Data);

    if (uploadPreset) {
      cloudinaryFormData.append('upload_preset', uploadPreset);
    } else if (apiKey && apiSecret) {
      const timestamp = Math.round(Date.now() / 1000).toString();
      const folder = 'task_images';
      // অ্যালফাবেটিকাল অর্ডারে প্যারামিটার সাইন করা
      const stringToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
      const signature = crypto.createHash('sha1').update(stringToSign).digest('hex');

      cloudinaryFormData.append('api_key', apiKey);
      cloudinaryFormData.append('timestamp', timestamp);
      cloudinaryFormData.append('signature', signature);
      cloudinaryFormData.append('folder', folder);
    } else {
      return NextResponse.json(
        {
          error:
            'Cloudinary ক্রেডেনশিয়াল অসম্পূর্ণ। CLOUDINARY_API_KEY ও CLOUDINARY_API_SECRET অথবা CLOUDINARY_UPLOAD_PRESET প্রদান করুন।',
        },
        { status: 500 }
      );
    }

    let cloudinaryRes: Response;
    try {
      cloudinaryRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        {
          method: 'POST',
          body: cloudinaryFormData,
        }
      );
    } catch (netErr: any) {
      console.error('[Cloudinary Network Error]:', netErr);
      return NextResponse.json(
        {
          error: `Cloudinary সার্ভারের সাথে সংযোগ করা যায়নি (${netErr.message || 'Fetch failed'})। ইন্টারনেট সংযোগ ও Cloud Name পরীক্ষা করুন।`,
        },
        { status: 502 }
      );
    }

    let cloudinaryData: any;
    try {
      cloudinaryData = await cloudinaryRes.json();
    } catch (parseErr: any) {
      console.error('[Cloudinary JSON Parse Error]:', parseErr);
      return NextResponse.json(
        { error: 'Cloudinary থেকে আসা রেসপন্স প্রসেস করতে ব্যর্থ হয়েছে।' },
        { status: 500 }
      );
    }

    if (!cloudinaryRes.ok) {
      console.error('[Cloudinary API Error]', cloudinaryData);
      return NextResponse.json(
        {
          error:
            cloudinaryData?.error?.message ||
            'Cloudinary-তে ছবি আপলোড করতে সমস্যা হয়েছে। ক্রেডেনশিয়াল পরীক্ষা করুন।',
        },
        { status: cloudinaryRes.status || 500 }
      );
    }

    return NextResponse.json({
      message: 'ছবি সফলভাবে ক্লাউডিনারিতে আপলোড হয়েছে!',
      url: cloudinaryData.secure_url || cloudinaryData.url,
      publicId: cloudinaryData.public_id,
    });
  } catch (error: any) {
    console.error('[Upload Route Error]', error);
    return NextResponse.json(
      { error: error.message || 'ছবি আপলোডে অপ্রত্যাশিত ত্রুটি ঘটেছে।' },
      { status: 500 }
    );
  }
}
