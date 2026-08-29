# Vercel Deployment & MongoDB Atlas Troubleshooting Guide 🚀

এই গাইডে Vercel-এ ডিপ্লয়মেন্টের পর **"User not created"** এবং **"Issue connecting server"** সমস্যার মূল কারণ এবং ৩-মিনিটের স্থায়ী সমাধান বিস্তারিতভাবে দেওয়া হয়েছে।

---

## 🔍 সমস্যার মূল কারণ (Why User was Not Created on Vercel)

Vercel-এ ডিপ্লয় করার পর ইউজার তৈরি না হওয়া এবং ডাটাবেজ কানেকশন ফেইল করার প্রধান ৩টি কারণ ছিল:

### ১. MongoDB Atlas Network Access (আইপি হোয়াইটলিস্ট সমস্যা) ⚠️ [সবচেয়ে প্রধান কারণ]
- লোকাল কম্পিউটারে কাজ করলেও Vercel একটি **Serverless Platform**। Vercel-এর সার্ভারলেস ফাংশনগুলো AWS/GCP-এর ডাইনামিক আইপি থেকে রান হয়।
- আপনার MongoDB Atlas-এ যদি শুধু লোকাল আইপি অ্যাড করা থাকে, তাহলে Vercel-এর সার্ভারলেস ফাংশনগুলোর কানেকশন Atlas ড্রপ করে দেয় (`MongooseServerSelectionError: connection timed out`)।
- **সমাধান**: Atlas-এ `0.0.0.0/0` (Allow Access from Anywhere) আইপি যুক্ত করতে হবে।

### ২. Vercel Dashboard-এ Environment Variables না দেওয়া 🔑
- লোকাল মেশিনের `.env.local` ফাইল গিট বা Vercel-এ যায় না (সিকিউরিটি কারণে এটি `.gitignore`-এ থাকে)।
- Vercel-এ প্রজেক্ট সেটিংসের ভেতর `MONGODB_URI` এবং `NEXTAUTH_SECRET` সেট না থাকলে ব্যাকএন্ড কোনো ডাটাবেজ অ্যাড্রেস পায় না, ফলে সাইনআপ ক্র্যাশ করে।

### ৩. সার্ভারলেস কোল্ড-স্টার্ট টাইমআউট (Serverless Cold-Start Timeout) ⏱️
- পূর্বে `serverSelectionTimeoutMS: 5000` (৫ সেকেন্ড) ছিল। Vercel সার্ভারলেস ফাংশন প্রথমবার জাগ্রত হতে এবং Atlas ক্লাউডের সাথে হ্যান্ডশেক করতে কখনও কখনও ৬-৭ সেকেন্ড লাগতে পারে।
- ফলে ৫ সেকেন্ডে টাইমআউট হয়ে যেত।

---

## 🛠️ আমরা কোডে যেসব সমাধান ও প্লাগিন যুক্ত করেছি:

1. **Vercel অফিশিয়াল প্লাগিন ইনস্টলেশন**:
   - 📊 **`@vercel/analytics`**: রিয়েল-টাইম ভিজিটর এবং পেজভিউ অ্যানালিটিক্স।
   - ⚡ **`@vercel/speed-insights`**: Core Web Vitals এবং পেজ স্পিড পারফরম্যান্স ট্র্যাকিং।
   - [`src/app/layout.tsx`](file:///Users/anwar/Desktop/learning/task-manager/src/app/layout.tsx)-এ স্বয়ংক্রিয়ভাবে প্লাগিন দুটি সক্রিয় করা হয়েছে।
2. **সার্ভারলেস ডাটাবেজ অপ্টিমাইজেশন ([`src/lib/mongodb.ts`](file:///Users/anwar/Desktop/learning/task-manager/src/lib/mongodb.ts))**:
   - `serverSelectionTimeoutMS: 15000` (১৫ সেকেন্ড) করা হয়েছে যাতে কোল্ড-স্টার্টে টাইমআউট না হয়।
   - `bufferCommands: true` সক্রিয় করা হয়েছে যাতে হ্যান্ডশেক চলাকালীন কোনো কুয়েরি ক্র্যাশ না করে।
   - `minPoolSize: 0` করা হয়েছে যাতে আইডল সার্ভারলেস কন্টেইনার Atlas-এর কানেকশন লিমিট ধরে না রাখে।
3. **Vercel কনফিগারেশন ফাইল ([`vercel.json`](file:///Users/anwar/Desktop/learning/task-manager/vercel.json))**:
   - API রুটের এক্সিকিউশন টাইমআউট বাড়িয়ে ৩০ সেকেন্ড (`maxDuration: 30`) করা হয়েছে।
   - CORS ও সিকিউরিটি হেডার যুক্ত করা হয়েছে।
4. **সরাসরি ডায়াগনস্টিক হেলথ রুট ([`/api/health`](file:///Users/anwar/Desktop/learning/task-manager/src/app/api/health/route.ts))**:
   - আপনার Vercel ডোমেইনে ভিজিট করে সরাসরি ক্লাউড ডাটাবেজ কানেকশন ও ভ্যারিয়েবল চেক করতে পারবেন: `https://your-domain.vercel.app/api/health`।
5. **সাইনআপ এপিআইতে রিয়েল-টাইম ডায়াগনসিস ([`src/app/api/auth/signup/route.ts`](file:///Users/anwar/Desktop/learning/task-manager/src/app/api/auth/signup/route.ts))**:
   - এখন কানেকশন ফেইল হলে স্পষ্ট জানিয়ে দেওয়া হবে যে Atlas IP হোয়াইটলিস্ট নাকি MONGODB_URI অনুপস্থিত।

---

## 📋 Vercel-এ সফলভাবে চালু করার ৩টি সহজ ধাপ:

### ধাপ ১: MongoDB Atlas-এ Vercel আইপি সক্রিয় করুন (১ মিনিট)
1. ব্রাউজারে **[cloud.mongodb.com](https://cloud.mongodb.com)**-এ লগইন করুন।
2. বামদিকের সাইডবারে **Security** সেকশনের নিচে **Network Access**-এ ক্লিক করুন।
3. **+ ADD IP ADDRESS** বাটনে ক্লিক করুন।
4. **ALLOW ACCESS FROM ANYWHERE** বাটনে চাপ দিন (অথবা IP Address ঘরে `0.0.0.0/0` লিখুন)।
5. **Confirm** করুন।

---

### ধাপ ২: Vercel Dashboard-এ Environment Variables সেট করুন (১ মিনিট)
1. **[vercel.com](https://vercel.com)**-এ আপনার ডিপ্লয় করা প্রজেক্টে যান।
2. **Settings** ট্যাবে যান এবং বামের মেনু থেকে **Environment Variables** সিলেক্ট করুন।
3. নিচের ৪টি ভ্যারিয়েবল যোগ করুন:

| Key (নাম) | Value (মান) |
| :--- | :--- |
| **`MONGODB_URI`** | আপনার অনলাইন MongoDB Atlas কানেকশন স্ট্রিং (যেমন: `mongodb+srv://user:pass@cluster0.xxx.mongodb.net/taskDB?retryWrites=true&w=majority`) |
| **`NEXTAUTH_SECRET`** | যেকোনো দীর্ঘ সিক্রেট স্ট্রিং (যেমন: `task_manager_production_secret_key_8492021`) |
| **`NEXTAUTH_URL`** | আপনার Vercel লাইভ ডোমেইন (যেমন: `https://your-project.vercel.app`) |
| **`JWT_SECRET`** | যেকোনো সুরক্ষিত স্ট্রিং (যেমন: `task_jwt_secret_production_2026`) |

> **জরুরি**: এনভায়রনমেন্ট ভ্যারিয়েবল সেভ করার পর Vercel-এ **Deployments** ট্যাবে গিয়ে সর্বশেষ ডিপ্লয়মেন্টের পাশে থাকা **`Redeploy`** বাটনে ক্লিক করুন যাতে নতুন ভ্যারিয়েবলগুলো কার্যকর হয়।

---

### ধাপ ৩: কানেকশন পরীক্ষা করুন
আপনার Vercel লাইভ লিঙ্কের শেষে `/api/health` লিখে ব্রাউজারে এন্টার দিন:
```
https://your-project.vercel.app/api/health
```
সব ঠিক থাকলে স্ক্রিনে দেখতে পাবেন:
```json
{
  "status": "healthy",
  "message": "✅ Server and MongoDB Atlas connected successfully on Vercel!"
}
```

এখন সাইনআপ পেজে গিয়ে ইউজার তৈরি করুন—ইউজার সাথে সাথে তৈরি হবে এবং ড্যাশবোর্ডে লগইন হয়ে যাবে! 🎉
