# টাস্ক ম্যানেজার ও টিম কোলাবোরেশন প্ল্যাটফর্ম - কোডের সম্পূর্ণ বাংলা ব্যাখ্যা 📚

এই ডকুমেন্টে প্রজেক্টের প্রতিটি ফাইল, আর্কিটেকচার, MongoDB মডেল, রোল-ভিত্তিক নীতি (RBAC), মাল্টি-অ্যাসাইনি, টিম মেনশন ও আলোচনা, থিম টগল এবং পাসওয়ার্ড রিসেট লজিকের লাইন-বাই-লাইন ও ফাংশনভিত্তিক বিস্তারিত বাংলা ব্যাখ্যা দেওয়া হয়েছে।

---

## সূচিপত্র (Table of Contents)
1. [প্রজেক্টের ওভারভিউ ও স্ট্যান্ডার্ড টাস্ক ম্যানেজার থিওরি](#১-প্রজেক্টের-ওভারভিউ-ও-স্ট্যান্ডার্ড-টাস্ক-ম্যানেজার-থিওরি)
2. [MongoDB ডাটাবেজ মডেল ও স্কিমা (Mongoose)](#২-mongodb-ডাটাবেজ-মডেল-ও-স্কিমা)
3. [রোল-ভিত্তিক অ্যাক্সেস কন্ট্রোল (RBAC - Security Matrix)](#৩-রোল-ভিত্তিক-অ্যাক্সেস-কন্ট্রোল-rbac)
4. [টিম কোলাবোরেশন: মাল্টি-অ্যাসাইনি ও @মেনশন](#৪-টিম-কোলাবোরেশন-মাল্টি-অ্যাসাইনি-ও-মেনশন)
5. [ডার্ক ও লাইট মোড টগল (Theme Management)](#৫-ডার্ক-ও-লাইট-মোড-টগল)
6. [ইমেইল OTP ভিত্তিক পাসওয়ার্ড রিসেট ফ্লো](#৬-ইমেইল-otp-ভিত্তিক-পাসওয়ার্ড-রিসেট-ফ্লো)
7. [Axios দিয়ে ডেটা ফেচিং ও এপিআইসমূহ](#৭-axios-দিয়ে-ডেটা-ফেচিং-ও-এপিআইসমূহ)
8. [প্রিন্ট, PDF ও DOCX ডকুমেন্ট এক্সপোর্ট](#৮-প্রিন্ট-pdf-ও-docx-ডকুমেন্ট-এক্সপোর্ট)
9. [JSON Web Token (JWT) ও ডুয়াল অথেনটিকেশন আর্কিটেকচার](#৯-json-web-token-jwt-ও-ডুয়াল-অথেনটিকেশন-আর্কিটেকচার)
10. [রেট লিমিটার ও সাইবার সুরক্ষা](#১০-রেট-লিমিটার-ও-সাইবার-সুরক্ষা)
11. [কীভাবে প্রজেক্টটি চালু করবেন](#১১-কীভাবে-প্রজেক্টটি-চালু-করবেন)

---

## ১. প্রজেক্টের ওভারভিউ ও স্ট্যান্ডার্ড টাস্ক ম্যানেজার থিওরি

আধুনিক সফটওয়্যার ইঞ্জিনিয়ারিং ও এজাইল মেথডোলজি অনুসারে একটি স্ট্যান্ডার্ড টাস্ক ম্যানেজমেন্ট প্ল্যাটফর্মে নিম্নলিখিত স্তম্ভগুলো অন্তর্ভুক্ত থাকে:

1. **Core Task Management (MVP Lifecycle)**:
   - **অবস্থা (Status)**:
     - `pending`: কাজ শুরু হয়নি (To Do / Backlog)।
     - `in_progress`: কাজ বর্তমানে চলমান।
     - `in_review`: কাজটি সম্পন্ন হয়েছে এবং টিম লিড/এডমিনের পর্যালোচনার অপেক্ষায়।
     - `completed`: কাজ সফলভাবে সম্পন্ন হয়েছে।
   - **অগ্রাধিকার (Priority Matrix)**:
     - `low`: সাধারণ গুরুত্ব।
     - `medium`: মাঝারি গুরুত্ব।
     - `high`: উচ্চ অগ্রাধিকার।
     - `urgent`: অতি জরুরি (Emergency)।
   - **সময়সীমা ও মেটাডাটা**: Due Date, Tags/Labels এবং তৈরিকৃত ও আপডেটেড টাইমস্ট্যাম্প।
2. **Community & Shared Visibility**:
   - প্ল্যাটফর্মের যেকোনো ব্যবহারকারী সমস্ত পাবলিক টাস্ক দেখতে পারে।
   - প্রতিটি টাস্কে আপলোডারের নাম (`uploaderName`), ইমেইল এবং প্রোফাইল ব্যাজ ট্রেস হিসেবে সংরক্ষিত থাকে।

---

## ২. MongoDB ডাটাবেজ মডেল ও স্কিমা

PostgreSQL রিলেশনাল ডাটাবেজ সম্পূর্ণ পরিবর্তন করে **MongoDB (Mongoose)** ব্যবহার করা হয়েছে।

### ক. `User` মডেল (`src/models/User.ts`)
```typescript
const UserSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String }, // গুগল ইউজারদের ক্ষেত্রে অপশনাল
  image: { type: String, default: null },
  role: { type: String, enum: ['admin', 'member', 'viewer'], default: 'member' },
  resetOtp: { type: String, default: null },
  resetOtpExpires: { type: Date, default: null },
}, { timestamps: true });
```
- **ব্যাখ্যা**: এতে ইউজারের মৌলিক তথ্য ছাড়াও তার রোল এবং পাসওয়ার্ড রিসেট করার জন্য ৬-সংখ্যার ওটিপি ও ওটিপির ১০ মিনিটের মেয়াদ সংরক্ষিত থাকে।

### খ. `Task` মডেল (`src/models/Task.ts`)
```typescript
const TaskSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  status: { type: String, enum: ['pending', 'in_progress', 'in_review', 'completed'], default: 'pending' },
  priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
  dueDate: { type: String, default: null },
  tags: [{ type: String }],
  
  // আপলোডার ট্রেস (Trace of Uploader)
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  uploaderName: { type: String, required: true },
  uploaderEmail: { type: String, required: true },
  uploaderImage: { type: String },

  // একক বা একাধিক অ্যাসাইনি (Multi-Assignees)
  assignees: [{
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    name: { type: String, required: true },
    email: { type: String, required: true },
    image: { type: String }
  }],

  // কমেন্টস ও টিম মেনশন
  comments: [{
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    userName: { type: String, required: true },
    userImage: { type: String },
    text: { type: String, required: true },
    mentions: [{ type: String }],
    createdAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });
```

### গ. কানেকশন ক্যাশ ও কানেকশন পুলিং (`src/lib/mongodb.ts`)
MongoDB Atlas ফ্রি ও শেয়ার্ড ক্লাস্টারের কানেকশন লিমিট (৫০০ কানেকশন) যাতে দ্রুত শেষ না হয়ে যায়, সেজন্য অপ্টিমাইজড কানেকশন ক্যাশ কনফিগারেশন করা হয়েছে:
1. **`maxPoolSize: 10`**: Mongoose-এর ডিফল্ট ১০০ কানেকশনের পরিবর্তে মাত্র ১০টি কানেকশন পুল তৈরি করে, ফলে ক্লাস্টারের লিমিট সুরক্ষিত থাকে।
2. **`minPoolSize: 1`**: ১টি ওয়ার্ম কানেকশন সদা জাগ্রত রাখে যাতে কুয়েরি দ্রুত সম্পন্ন হয়।
3. **`maxIdleTimeMS: 30000`**: কোনো কানেকশন ৩০ সেকেন্ডের বেশি অব্যবহৃত বা অলস পড়ে থাকলে স্বয়ংক্রিয়ভাবে ক্লাস্টারে ছেড়ে দেওয়া হয়।
4. **`globalThis` ক্যাশ Singleton**: Next.js সার্ভারলেস ও ডেভেলপমেন্ট হট-মডিউল রিলোডে (HMR) যেন প্রতি কোড সেভে নতুন কানেকশন তৈরি না হয়, সেজন্য `globalThis.mongooseCache` ব্যবহার করে পূর্বের কানেকশন পুনঃব্যবহার করা হয়।
5. **`readyState` ভ্যালিডেশন**: কানেকশন ড্রপ হলে বা সংযোগ বিচ্ছিন্ন হলে ক্যাশ স্বয়ংক্রিয়ভাবে শূন্য হয়ে নতুন কানেকশন প্রস্তুত করে।
6. **Graceful Shutdown**: সার্ভার রিস্টার্ট বা বন্ধ হলে `SIGINT`/`SIGTERM` হ্যান্ডলার সক্রিয় কানেকশন অবিলম্বে রিলিজ করে।

---

## ৩. রোল-ভিত্তিক অ্যাক্সেস কন্ট্রোল (RBAC)

সিস্টেমে ৩টি সুনির্দিষ্ট ভূমিকা (Role) রয়েছে:

| ভূমিকা (Role) | টাস্ক দেখা (Read) | টাস্ক তৈরি (Create) | টাস্ক এডিট (Update) | টাস্ক ডিলিট (Delete) |
| :--- | :---: | :---: | :---: | :---: |
| **`admin`** | ✅ সম্পূর্ণ | ✅ যেকোনো | ✅ যেকোনো টাস্ক ও অ্যাসাইনি | ✅ যেকোনো টাস্ক |
| **`member`** | ✅ সম্পূর্ণ | ✅ নিজের | ✅ নিজের তৈরি বা অ্যাসাইন করা | ✅ শুধুমাত্র নিজের তৈরি |
| **`viewer`** | ✅ রিড-অনলি | ❌ নিষেধ | ❌ নিষেধ | ❌ নিষেধ |

> **স্বয়ংক্রিয় প্রমোশন**: ডাটাবেজে প্রথম নিবন্ধিত ইউজারকে স্বয়ংক্রিয়ভাবে `admin` রোল প্রদান করা হয়।

---

## ৪. টিম কোলাবোরেশন: মাল্টি-অ্যাসাইনি ও @মেনশন

1. **মাল্টি-অ্যাসাইনি (Multi-Assignees)**:
   - টাস্ক তৈরি বা এডিটের সময় `TaskModal`-এ টিম মেম্বারদের তালিকা প্রদর্শিত হয়।
   - চেকবক্স বা ক্লিক করে একক বা একাধিক সহকর্মীকে নির্দিষ্ট টাস্কে যুক্ত করা যায়।
   - ড্যাশবোর্ডে **"আমাকে নির্ধারিত (Assigned to Me)"** ট্যাবে ক্লিক করলে সেই ইউজারকে দেয়া সমস্ত টাস্ক তাৎক্ষণিক ফিল্টার হয়ে যায়।
2. **টিম কমেন্টস ও @মেনশন (`TaskDetailsModal.tsx`)**:
   - যেকোনো টাস্ক কার্ডের মেসেজ আইকনে ক্লিক করলে আলোচনা থ্রেড ওপেন হয়।
   - কমেন্টের ভেতর `@নাম` (যেমন: `@anwar`) লিখলে তা স্বয়ংক্রিয়ভাবে সনাক্ত হয় এবং কমেন্ট বোর্ডে হাইলাইট হয়ে প্রদর্শিত হয়।

---

## ৫. ডার্ক ও লাইট মোড টগল

- **ডিফল্ট মান**: ব্যবহারকারীর রিকোয়ারমেন্ট অনুযায়ী ডিফল্ট মোড হলো **Light Mode**।
- **`ThemeProvider.tsx`**: React Context ব্যবহার করে `localStorage`-এ থিম স্টেট সেভ করে রাখে।
- **`ThemeToggle.tsx`**: হেডার এবং সাইনআপ/লগইন স্ক্রিনে সান (Sun) ও মুন (Moon) আইকন সম্বলিত বাটন থাকে।
- ডার্ক মোড অন করলে `document.documentElement` এ `dark` ক্লাস যুক্ত হয় এবং Tailwind CSS এর মাধ্যমে পুরো সাইটের কালার স্কিম মসৃণভাবে পরিবর্তিত হয়।

---

## ৬. ইমেইল OTP ভিত্তিক পাসওয়ার্ড রিসেট ফ্লো

1. **ধাপ ১ - ওটিপি রিকোয়েস্ট (`/api/auth/forgot-password`)**:
   - ইউজার তার ইমেইল প্রদান করলে ব্যাকএন্ডে ক্রিপ্টোগ্রাফিক ৬-ডিজিটের সংখ্যাযুক্ত ওটিপি তৈরি হয়:
     ```typescript
     const otp = Math.floor(100000 + Math.random() * 900000).toString();
     ```
   - ওটিপির এক্সপায়ারেশন সময় সেট করা হয় বর্তমান সময়ের ১০ মিনিট পর (`Date.now() + 10 * 60 * 1000`)।
   - `nodemailer` দিয়ে ইউজারের ইমেইলে ওটিপি পাঠানো হয়।
   - **ডেভ-ফ্রেন্ডলি ফলব্যাক**: যদি `.env.local` এ কোনো SMTP ক্রেডেনশিয়ালস না থাকে, তবে টার্মিনাল কনসোলে ওটিপি প্রিন্ট হয় যাতে লোকাল টেস্টিং বাধাগ্রস্ত না হয়।
2. **ধাপ ২ - ওটিপি ভেরিফিকেশন ও পাসওয়ার্ড আপডেট (`/api/auth/reset-password`)**:
   - ইউজার ওটিপি এবং নতুন পাসওয়ার্ড ইনপুট দেয়।
   - ওটিপি সঠিক ও মেয়াদোত্তীর্ণ না হলে `bcryptjs.hash(newPassword, 10)` দিয়ে পাসওয়ার্ড হ্যাশ করে ডাটাবেজে সংরক্ষণ করা হয়।

---

## ৭. Axios দিয়ে ডেটা ফেচিং ও এপিআইসমূহ

ফ্রন্টএন্ডে নেটিভ `fetch()` এর পরিবর্তে **Axios** ক্লায়েন্ট (`src/lib/api.ts`) ব্যবহার করা হয়েছে:

```typescript
import api from '@/lib/api';

// টাস্ক ফেচ
const res = await api.get('/api/tasks', { params: { filter: 'all', status: 'in_progress' } });

// নতুন টাস্ক তৈরি
await api.post('/api/tasks', taskData);

// টাস্ক স্ট্যাটাস পরিবর্তন
await api.patch(`/api/tasks/${taskId}`, { status: 'completed' });

// টাস্ক ডিলিট
await api.delete(`/api/tasks/${taskId}`);
```

---

## ৮. প্রিন্ট, PDF ও DOCX ডকুমেন্ট এক্সপোর্ট

- **PDF ডাউনলোড (`exportTaskToPDF`)**: `jspdf` এবং `jspdf-autotable` ব্যবহার করে টাস্ক আইডি, আপলোডারের নাম, অ্যাসাইনি তালিকা, অগ্রাধিকার, ডিউ ডেট ও পূর্ণ বিবরণ সংবলিত একটি A4 সাইজের PDF ডকুমেন্ট তৈরি হয়।
- **Word DOCX ডাউনলোড (`exportTaskToDOCX`)**: `docx` লাইব্রেরি ব্যবহার করে সত্যিকারের মাইক্রোসফট ওয়ার্ড ফাইল জেনারেট করা হয়।
- **সরাসরি প্রিন্ট ভিউ (`printTask`)**: ব্রাউজারের প্রিন্ট ডায়ালগ চালু করার জন্য ক্লিন প্রিন্ট ভিউ ওপেন হয়।
- **সম্মিলিত PDF রিপোর্ট (`exportAllTasksToPDF`)**: ড্যাশবোর্ডের উপরে থাকা "PDF রিপোর্ট" বাটনে ক্লিক করে সমস্ত টাস্কের একটি সম্মিলিত টেবিল সারাংশ ডাউনলোড করা যায়।

---

## ৯. JSON Web Token (JWT) ও ডুয়াল অথেনটিকেশন আর্কিটেকচার

এই প্রজেক্টে **ডুয়াল অথেনটিকেশন (Dual Auth Architecture)** বাস্তবায়ন করা হয়েছে:

### ক. JWT টোকেন জেনারেটর ও ভেরিফায়ার (`src/lib/jwt.ts`)
- `signToken(payload, '7d')`: ইউজারের আইডি, ইমেইল, নাম ও রোল দিয়ে ৭ দিনের জন্য ক্রিপ্টোগ্রাফিক্যালি সাইন্ড JWT টোকেন জেনারেট করে।
- `verifyToken(token)`: ইনকামিং Bearer টোকেন ভ্যালিডেট ও ডিকোড করে।
- `extractTokenFromHeader(request)`: `Authorization: Bearer <token>` হেডার থেকে টোকেনটি সংগ্রহ করে।

### খ. ডুয়াল অথেনটিকেশন হেল্পার (`src/lib/authHelper.ts`)
- `getAuthUser(request)`: এটি প্রথমে হেডার থেকে Bearer JWT টোকেন খোঁজে।
- হেডার না থাকলে ব্রাউজারের সেশন কুকি (`getServerSession`) থেকে তথ্য নিয়ে ইউজার ভেরিফাই করে।
- ফলে একই API ব্রাউজার ফ্রন্টএন্ড এবং মোবাইল অ্যাপ/পোস্টম্যান উভয় মাধ্যম থেকেই কাজ করতে পারে।
- ইউজার চাইলে `/api/auth/token` এন্ডপয়েন্টে কল করে সরাসরি এক্সটার্নাল কাজের জন্য JWT টোকেন সংগ্রহ করতে পারে।

---

## ১০. রেট লিমিটার ও সাইবার সুরক্ষা (`src/lib/rateLimiter.ts`)

ব্রুট-ফোর্স (Brute-force) পাসওয়ার্ড ক্র্যাকিং, ওটিপি স্প্যামিং এবং ডিডস (DDoS) প্রতিরোধে **Sliding Window Rate Limiter** তৈরি করা হয়েছে:

1. **আইপি ট্র্যাকিং**: রিকোয়েস্টের `x-forwarded-for` বা `x-real-ip` হেডার থেকে ক্লায়েন্টের আইপি সংগ্রহ করা হয়।
2. **রেট লিমিট পলিসিসমূহ**:
   - **OTP & Password Reset (`OTP_PASSWORD_RESET`)**: ১৫ মিনিটে সর্বোচ্চ ৫টি রিকোয়েস্ট।
   - **User Signup (`SIGNUP`)**: ১ ঘণ্টায় সর্বোচ্চ ১০টি রেজিস্ট্রেশন।
   - **General Tasks API (`GENERAL_API`)**: ১ মিনিটে সর্বোচ্চ ৬০টি রিকোয়েস্ট।
3. **HTTP 429 Too Many Requests রেসপন্স**:
   - সীমা অতিক্রম করলে স্বয়ংক্রিয়ভাবে ৪২৯ স্ট্যাটাস কোড সহ রেসপন্স যায়।
   - এতে `Retry-After` এবং `X-RateLimit-Reset` হেডার পাঠানো হয় যাতে ক্লায়েন্ট জানতে পারে ঠিক কত সেকেন্ড পর পুনরায় রিকোয়েস্ট পাঠানো যাবে।

---

## ১১. কীভাবে প্রজেক্টটি চালু করবেন

### ১. এনভায়রনমেন্ট ভ্যারিয়েবল সেটআপ (`.env.local`)
`.env.local` ফাইলে আপনার অনলাইন MongoDB Atlas সংযোগ স্ট্রিং দিন:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxx.mongodb.net/taskDB?retryWrites=true&w=majority
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=task_manager_secret_key_84930291_secure_session_key
JWT_SECRET=task_manager_jwt_secret_key_secure_2026
```

### ২. মঙ্গোডিবি সংযোগ টেস্ট করা
```bash
npm run db:seed
```

### ৩. ডেভেলপমেন্ট সার্ভার চালু
```bash
npm run dev
```
ব্রাউজারে ওপেন করুন: **[http://localhost:3000](http://localhost:3000)**
