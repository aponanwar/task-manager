# টাস্ক ম্যানেজার (Task Manager) - কোডের সম্পূর্ণ বাংলা ব্যাখ্যা 📚

এই ডকুমেন্টে প্রজেক্টের প্রতিটি ফাইল, আর্কিটেকচার, ডাটাবেজ কোয়েরি এবং লজিকের লাইন-বাই-লাইন ও ফাংশনভিত্তিক বিস্তারিত বাংলা ব্যাখ্যা দেওয়া হয়েছে।

---

## সূচিপত্র (Table of Contents)
1. [প্রজেক্টের ওভারভিউ ও টেকনোলজি স্ট্যাক](#১-প্রজেক্টের-ওভারভিউ-ও-টেকনোলজি-স্ট্যাক)
2. [ডাটাবেজ আর্কিটেকচার ও স্কিমা (Raw PostgreSQL)](#২-ডাটাবেজ-আর্কিটেকচার-ও-স্কিমা)
3. [ডাটাবেজ সংযোগ ও পুলিং (`src/lib/db.ts`)](#৩-ডাটাবেজ-সংযোগ-ও-পুলিং-srclibdbts)
4. [অথেনটিকেশন সিস্টেম (`src/lib/auth.ts` ও এপিআই)](#৪-অথেনটিকেশন-সিস্টেম)
5. [টাস্ক CRUD অপারেশন এপিআইসমূহ](#৫-টাস্ক-crud-অপারেশন-এপিআইসমূহ)
6. [ইউজার ইন্টারফেস ও কম্পোনেন্টসমূহ](#৬-ইউজার-ইন্টারফেস-ও-কম্পোনেন্টসমূহ)
7. [প্রিন্ট এবং PDF ও DOCX ডকুমেন্ট এক্সপোর্ট ইউটিলিটি (`src/lib/exportUtils.ts`)](#৭-প্রিন্ট-এবং-pdf-ও-docx-ডকুমেন্ট-এক্সপোর্ট-ইউটিলিটি-srclibexportutilsts)
8. [কীভাবে প্রজেক্টটি রান করবেন](#৮-কীভাবে-প্রজেক্টটি-রান-করবেন)

---

## ১. প্রজেক্টের ওভারভিউ ও টেকনোলজি স্ট্যাক

- **Next.js (App Router)**: ফুলস্ট্যাক রিয়্যাক্ট ফ্রেমওয়ার্ক যা একই সাথে সার্ভার সাইড এবং ক্লায়েন্ট সাইড হ্যান্ডল করে।
- **TypeScript**: কোডের টাইপ সেফটি এবং বাগ প্রতিরোধের জন্য।
- **Tailwind CSS**: আধুনিক ও রেসপনসিভ ইউজার ইন্টারফেস ডিজাইনের জন্য।
- **PostgreSQL (`pg` / `node-postgres`)**: কোনো ORM (Prisma / Drizzle ইত্যাদি) ছাড়াই সরাসরি Raw SQL কোয়েরি চালানোর জন্য।
- **NextAuth.js**: গুগল লগইন এবং ইমেইল/পাসওয়ার্ড ক্রেডেনশিয়ালস হ্যান্ডল করার জন্য।
- **Bcryptjs**: ইউজার পাসওয়ার্ড এনক্রিপ্ট/হ্যাশ করার জন্য।

---

## ২. ডাটাবেজ আর্কিটেকচার ও স্কিমা

### টেবিল ১: `users` (ব্যবহারকারী টেবিল)
```sql
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,                          -- ইউনিক অটো-ইনক্রিমেন্ট আইডি
    name VARCHAR(255) NOT NULL,                     -- ইউজারের পুরো নাম
    email VARCHAR(255) UNIQUE NOT NULL,             -- ইউনিক ইমেইল এড্রেস
    password VARCHAR(255),                          -- bcryptjs দিয়ে হ্যাশ করা পাসওয়ার্ড (গুগল লগইনে নাল হতে পারে)
    image TEXT,                                     -- প্রোফাইল ছবির লিংক (গুগল থেকে প্রাপ্ত)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP -- তৈরির সময়
);
```

### টেবিল ২: `tasks` (টাস্ক টেবিল)
```sql
CREATE TABLE IF NOT EXISTS tasks (
    id SERIAL PRIMARY KEY,                          -- ইউনিক টাস্ক আইডি
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, -- কোন ইউজারের টাস্ক (Foreign Key)
    title VARCHAR(255) NOT NULL,                    -- টাস্কের শিরোনাম
    description TEXT,                               -- বিস্তারিত বিবরণ
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')), -- অবস্থা
    priority VARCHAR(50) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),            -- অগ্রাধিকার
    due_date DATE,                                  -- শেষ করার সময়সীমা
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

> **লক্ষণীয় বিষয়**: `ON DELETE CASCADE` ব্যবহার করায় কোনো ইউজার একাউন্ট মুছে ফেললে তার সমস্ত টাস্ক ডাটাবেজ থেকে স্বয়ংক্রিয়ভাবে মুছে যাবে।

---

## ৩. ডাটাবেজ সংযোগ ও পুলিং (`src/lib/db.ts`)

```typescript
import { Pool, QueryResult, QueryResultRow } from 'pg';
```

### ব্যাখ্যা:
1. **Connection Pool (`new Pool(...)`)**: 
   - প্রতি রিকোয়েস্টে ডাটাবেসের সাথে নতুন TCP কানেকশন খোলা খুবই ব্যয়বহুল। কানেকশন পুল পূর্বেই তৈরি থাকা কানেকশনগুলোকে রি-ইউজ করে, ফলে অ্যাপ্লিকেশন অতি দ্রুত কাজ করে।
2. **Singleton Pattern (`global._pgPool`)**:
   - Next.js ডেভেলপমেন্ট মোডে Hot Module Replacement (HMR) এর কারণে কোড প্রতিবার রি-রেন্ডার হয়। সিঙ্গেলটন প্যাটার্ন নিশ্চিত করে যে মেমোরিতে অতিরিক্ত পুল তৈরি হয়ে ডাটাবেস ক্র্যাশ না করে।
3. **`query(text, params)` হেল্পার ফাংশন**:
   - এটি একটি জেনেরিক ফাংশন যা যেকোনো SQL কোয়েরি এক্সিকিউট করে।
   - **SQL Injection Prevention**: আমরা কখনোই স্ট্রিং কনক্যাটেনেশন (`SELECT * FROM users WHERE email = '` + email + `'`) করি না। বরং `$1, $2` ইত্যাদি প্যারামিটারাইজড প্লেসহোল্ডার ব্যবহার করি যা ডেটাকে কোয়েরির অংশ হতে আলাদা রাখে।

---

## ৪. অথেনটিকেশন সিস্টেম

### ক. ইউজার রেজিস্ট্রেশন এপিআই (`src/app/api/auth/signup/route.ts`)
1. ক্লায়েন্ট থেকে পাঠানো `name`, `email`, `password` রিসিভ করে।
2. ইমেইলটি আগে ডাটাবেজে রয়েছে কি না তা চেক করতে কুয়েরি করা হয়:
   ```sql
   SELECT id FROM users WHERE email = $1 LIMIT 1;
   ```
3. পাসওয়ার্ডকে `bcrypt.hash(password, 10)` দিয়ে হ্যাশ করে নিরাপদে ডাটাবেসে সেভ করা হয়:
   ```sql
   INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email;
   ```

### খ. লগইন ও সেশন হ্যান্ডলিং (`src/lib/auth.ts`)
1. **Credentials Provider**:
   - ইউজার ইমেইল ও পাসওয়ার্ড দিলে ডাটাবেজ থেকে ইউজার খোঁজা হয়:
     ```sql
     SELECT * FROM users WHERE email = $1 LIMIT 1;
     ```
   - `bcrypt.compare(credentials.password, user.password)` দিয়ে পাসওয়ার্ড সঠিক কি না যাচাই করা হয়।
2. **Google OAuth Provider**:
   - ব্যবহারকারী "Google দিয়ে সাইন ইন" বাটনে ক্লিক করলে গুগল থেকে নাম ও ইমেইল আসে।
   - `signIn` কলব্যাকে চেক করা হয় ইউজারটি পূর্বে এসেছে কি না। না থাকলে Raw SQL দিয়ে স্বয়ংক্রিয়ভাবে ইউজার টেবিলে যোগ করা হয়:
     ```sql
     INSERT INTO users (name, email, image) VALUES ($1, $2, $3) RETURNING id;
     ```
3. **JWT ও Session কলব্যাক**:
   - ইউজারের ডাটাবেজ `id` টোকেন এবং সেশনে যুক্ত করে দেওয়া হয়, যেন সব এপিআই রুটে `session.user.id` দিয়ে ইউজারের টাস্ক ফিল্টার করা যায়।

---

## ৫. টাস্ক CRUD অপারেশন এপিআইসমূহ

### ক. টাস্ক লিস্ট ও স্ট্যাটিস্টিক্স আনা (`GET /api/tasks`)
- লগইন করা ইউজারের নিজস্ব টাস্ক পাওয়ার কোয়েরি:
  ```sql
  SELECT id, user_id, title, description, status, priority, 
         TO_CHAR(due_date, 'YYYY-MM-DD') as due_date, 
         created_at, updated_at
  FROM tasks
  WHERE user_id = $1 AND status = $2 ...
  ORDER BY created_at DESC;
  ```
- টাস্কের পরিসংখ্যান (Stats) লাইভ হিসাব করার কোয়েরি:
  ```sql
  SELECT 
    COUNT(*)::int AS total,
    COUNT(*) FILTER (WHERE status = 'pending')::int AS pending,
    COUNT(*) FILTER (WHERE status = 'in_progress')::int AS in_progress,
    COUNT(*) FILTER (WHERE status = 'completed')::int AS completed
  FROM tasks
  WHERE user_id = $1;
  ```

### খ. নতুন টাস্ক তৈরি (`POST /api/tasks`)
```sql
INSERT INTO tasks (user_id, title, description, status, priority, due_date)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING *;
```

### গ. টাস্ক আপডেট ও স্ট্যাটাস পরিবর্তন (`PUT / PATCH /api/tasks/[id]`)
- টাস্কের ডেটা পরিবর্তন করার কোয়েরি:
  ```sql
  UPDATE tasks 
  SET title = $1, description = $2, status = $3, priority = $4, due_date = $5, updated_at = CURRENT_TIMESTAMP
  WHERE id = $6 AND user_id = $7
  RETURNING *;
  ```
  *(এখানে `AND user_id = $7` দেওয়ার কারণে অন্য কোনো ইউজার অন্যের টাস্ক মডিফাই করতে পারবে না)*

### ঘ. টাস্ক মুছে ফেলা (`DELETE /api/tasks/[id]`)
```sql
DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING id;
```

---

## ৬. ইউজার ইন্টারফেস ও কম্পোনেন্টসমূহ

1. **`Navbar.tsx`**: টপ নেভিগেশন বার যাতে লগইন ইউজারের ছবি/নাম, নতুন টাস্ক বাটন এবং লগআউট সুবিধা রয়েছে।
2. **`TaskCard.tsx`**: প্রতিটি টাস্ক সুন্দর কার্ড আকারে দেখায়। এতে স্ট্যাটাস পরিবর্তনের বোতাম, অগ্রাধিকারের রঙ (High = লাল, Medium = হলুদ, Low = সবুজ) এবং এডিট/ডিলিট বোতাম রয়েছে।
3. **`TaskModal.tsx`**: নতুন টাস্ক যোগ করতে বা পূর্বে তৈরি করা টাস্ক সম্পাদনা করতে এই ডায়ালগ মোডালটি ব্যবহৃত হয়।
4. **`TaskFilter.tsx`**: রিয়েলটাইম সার্চবার এবং স্ট্যাটাস ও প্রায়োরিটি ড্রপডাউন ফিল্টার।
5. **`dashboard/page.tsx`**: মূল ড্যাশবোর্ড স্ক্রিন যাতে সকল তথ্যের ওভারভিউ এবং নোটিফিকেশন সিস্টেম ইন্টিগ্রেটেড রয়েছে।

---

## ৭. প্রিন্ট এবং PDF ও DOCX ডকুমেন্ট এক্সপোর্ট ইউটিলিটি (`src/lib/exportUtils.ts`)

এই প্রজেক্টে প্রতিটি টাস্ককে বিভিন্ন ফরম্যাটে প্রিন্ট ও ডাউনলোড করার সুবিধা রয়েছে:

### ক. একক টাস্ক PDF ডাউনলোড (`exportTaskToPDF`)
- `jspdf` এবং `jspdf-autotable` লাইব্রেরি ব্যবহার করে স্ট্যান্ডার্ড A4 সাইজের দৃষ্টিনন্দন PDF তৈরি করা হয়।
- এতে স্বয়ংক্রিয়ভাবে প্রজেক্ট হেডার, জেনারেশন তারিখ, টাস্ক আইডি, শিরোনাম, স্ট্যাটাস, অগ্রাধিকার, ডিউ ডেট এবং পূর্ণ বিবরণ সংবলিত একটি গ্রিড টেবিল ও বিবরণ ব্লক তৈরি হয়।

### খ. একক টাস্ক Word Document (.docx) ডাউনলোড (`exportTaskToDOCX`)
- `docx` লাইব্রেরি ব্যবহার করে সত্যিকারের মাইক্রোসফট ওয়ার্ড(`.docx`) ফাইল জেনারেট করা হয়।
- এতে হেডিং স্টাইল, টেবিল সেল ফরম্যাটিং এবং বিবরণ যুক্ত থাকে যা MS Word, Google Docs বা LibreOffice এ সরাসরি ওপেন করা যায়।

### গ. সরাসরি প্রিন্ট ভিউ (`printTask`)
- ব্রাউজারের প্রিন্ট ডায়ালগ (`window.print()`) চালু করার জন্য একটি আলাদা প্রিন্ট-ফ্রেন্ডলি HTML লেআউট তৈরি করে প্রিন্ট উইন্ডো ওপেন করে। এর মাধ্যমে ইউজার সরাসরি প্রিন্টারে প্রিন্ট বা "Save as PDF" করতে পারে।

### ঘ. সকল টাস্কের PDF সারাংশ রিপোর্ট (`exportAllTasksToPDF`)
- ড্যাশবোর্ডের সমস্ত টাস্কের একটি সংক্ষিপ্ত ল্যান্ডস্কেপ (Landscape) টেবিল রিপোর্ট তৈরি করে PDF আকারে ডাউনলোড করা যায়।

---

## ৮. কীভাবে প্রজেক্টটি রান করবেন

### ১. ডাটাবেজ ইনিশিয়ালাইজেশন
```bash
npm run db:init
```
*(এটি স্বয়ংক্রিয়ভাবে লোকাল পোস্টগ্রেসে `taskDB` তৈরি করবে এবং প্রয়োজনীয় টেবিল সেটআপ করবে)*

### ২. ডেভেলপমেন্ট সার্ভার চালু
```bash
npm run dev
```
এরপর ব্রাউজারে প্রবেশ করুন: [http://localhost:3000](http://localhost:3000)

### ৩. গুগল লগইন সেটআপ (ঐচ্ছিক)
গুগল লগইন কাজ করানোর জন্য [Google Cloud Console](https://console.cloud.google.com/) এ গিয়ে OAuth 2.0 Client ID তৈরি করুন এবং `.env.local` ফাইলে যুক্ত করুন:
```env
GOOGLE_CLIENT_ID=আপনার_ক্লায়েন্ট_আইডি
GOOGLE_CLIENT_SECRET=আপনার_ক্লায়েন্ট_সিক্রেট
```
Authorized Redirect URI হিসেবে সেট করুন: `http://localhost:3000/api/auth/callback/google`
