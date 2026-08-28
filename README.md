# Task Manager & Team Collaboration Platform 🚀

একটি পূর্ণাঙ্গ Next.js টাস্ক ম্যানেজমেন্ট ও টিম কোলাবোরেশন অ্যাপ্লিকেশন যা **TypeScript**, **Tailwind CSS**, **MongoDB Atlas (Online Database)** এবং **Axios** দিয়ে তৈরি।

---

## ✨ মূল ফিচারসমূহ (Features)

- 🌗 **Dark & Light Mode Toggle (ডিফল্ট: Light Mode)**:
  - এক ক্লিকে লাইট ও ডার্ক মোডে সুইচ করার সুবিধা, যা `localStorage`-এ সংরক্ষিত থাকে।
- 🍃 **MongoDB Online Database (Mongoose)**:
  - PostgreSQL সম্পূর্ণ বাদ দিয়ে MongoDB Atlas অনলাইন ক্লাস্টারের সাথে দ্রুত ও নিরাপদ কানেকশন।
- 👥 **টিম কোলাবোরেশন ও Multi-Assignees**:
  - প্রতিটি টাস্কে একক বা একাধিক সহকর্মীকে দায়িত্ব (Assign) দেওয়ার সুবিধা।
  - "আমাকে নির্ধারিত (Assigned to Me)" এবং "আমার তৈরি (My Tasks)" দ্রুত ফিল্টার ট্যাব।
- 💬 **টিম আলোচনা ও @মেনশন (Discussion & @Mentions)**:
  - প্রতিটি টাস্কে কমেন্ট সেকশন যেখানে টিম মেম্বারদের `@নাম` দিয়ে মেনশন করা যায়।
- 🛡️ **রোল-ভিত্তিক অ্যাক্সেস কন্ট্রোল (RBAC)**:
  - **Admin**: সমস্ত টাস্ক পরিচালনা ও যেকোনো টাস্ক ডিলিট করার অধিকার।
  - **Member**: টাস্ক তৈরি, নিজের আপলোড করা টাস্ক এডিট/ডিলিট এবং অ্যাসাইন করা কাজ পরিচালনা।
  - **Viewer**: রিড-অনলি মোড।
- 🔒 **নিরাপদ অথেনটিকেশন ও গুগল লগইন**:
  - ইমেইল ও পাসওয়ার্ড দিয়ে সাইনআপ এবং লগইন (Bcryptjs দিয়ে হ্যাশ করা)।
  - **Google OAuth 2.0 Login** সুবিধা।
- 🎟️ **JSON Web Token (JWT) ও ডুয়াল অথেনটিকেশন**:
  - ব্রাউজার সেশনের পাশাপাশি মোবাইল অ্যাপ বা এক্সটার্নাল ক্লায়েন্টের জন্য Bearer JWT টোকেন সমর্থন।
  - `/api/auth/token` এন্ডপয়েন্ট দিয়ে সরাসরি এক্সটার্নাল টোকেন সংগ্রহের সুবিধা।
- ⏱️ **রেট লিমিটার (Rate Limiting Security)**:
  - স্লাইডিং উইন্ডো রেট লিমিটারের মাধ্যমে ব্রুট-ফোর্স ও স্প্যামিং প্রতিরোধ।
  - ওটিপি পাসওয়ার্ড রিসেট (১৫ মিনিটে ৫টি), সাইনআপ (১ ঘণ্টায় ১০টি) এবং API রিকোয়েস্টের ওপর সক্রিয় সুরক্ষা।
- 🔑 **পাসওয়ার্ড রিসেট (Email OTP)**:
  - ইমেইলে ৬-ডিজিটের সংখ্যাযুক্ত ওটিপি পাঠিয়ে পাসওয়ার্ড রিসেট করার পূর্ণ সুবিধা।
- 🌐 **Axios Data Fetching**:
  - ক্লায়েন্ট সাইডে সমস্ত ডেটা আদান-প্রদান `axios` দিয়ে পরিচালিত।
- 🖨️ **প্রিন্ট ও ডকুমেন্ট এক্সপোর্ট (Print, PDF & Word DOCX)**:
  - প্রতিটি টাস্কের সরাসরি প্রিন্ট ভিউ, A4 সাইজের PDF ডাউনলোড এবং Microsoft Word (.docx) ফাইল ডাউনলোড।
  - সকল টাস্কের একটি সম্মিলিত PDF সারাংশ রিপোর্ট ডাউনলোড।
- 📖 **সম্পূর্ণ কোডের বাংলা ব্যাখ্যা**:
  - বিস্তারিত কোড বিশ্লেষণের জন্য দেখুন: [`BANGLA_CODE_EXPLANATION.md`](./BANGLA_CODE_EXPLANATION.md)

---

## 🛠️ টেকনোলজি স্ট্যাক (Tech Stack)

- **Frontend & Backend**: Next.js 14+ (App Router), React, TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Database**: MongoDB Atlas (via Mongoose)
- **Authentication**: NextAuth.js (Credentials + Google OAuth)
- **Data Fetching**: Axios
- **Mailing**: Nodemailer (Password Reset OTP)
- **Exporting**: jsPDF, jsPDF-AutoTable, docx

---

## 🚀 কীভাবে রান করবেন (Getting Started)

### ১. ডিপেন্ডেন্সি ইনস্টল করুন
```bash
npm install
```

### ২. এনভায়রনমেন্ট কনফিগারেশন (`.env.local`)
```env
# MongoDB Atlas Online Cluster URI
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxx.mongodb.net/taskDB?retryWrites=true&w=majority

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=task_manager_secret_key_84930291_secure_session_key

# Google OAuth (Optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Email OTP (Optional - empty will log OTP to console in dev mode)
SMTP_HOST=
SMTP_USER=
SMTP_PASS=
```

### ৩. ডেভেলপমেন্ট সার্ভার চালু করুন
```bash
npm run dev
```
ব্রাউজারে ওপেন করুন: **[http://localhost:3000](http://localhost:3000)**

---

## 📄 সম্পূর্ণ বাংলা ব্যাখ্যা
প্রতিটি ফাইল এবং লজিকের লাইন-বাই-লাইন বাংলা ব্যাখ্যার জন্য পড়ুন: [`BANGLA_CODE_EXPLANATION.md`](./BANGLA_CODE_EXPLANATION.md)
# task-manager
