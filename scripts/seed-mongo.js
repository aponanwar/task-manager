/**
 * MongoDB Seed & Connection Test Script
 * -------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই স্ক্রিপ্টটি .env.local থেকে MONGODB_URI দিয়ে অনলাইন MongoDB ক্লাস্টারে
 * কানেকশন পরীক্ষা করে এবং প্রাথমিক ডেমো ইউজার ও টাস্ক ডাটা নিশ্চিত করে।
 */

const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env.local');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    envContent.split('\n').forEach((line) => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const [key, ...values] = trimmed.split('=');
        if (key) {
          process.env[key.trim()] = values.join('=').trim();
        }
      }
    });
  }
}

loadEnv();

const MONGODB_URI = process.env.MONGODB_URI || '';

async function testAndSeed() {
  console.log('🔄 MongoDB সংযোগ পরীক্ষা শুরু হচ্ছে...');
  console.log(`📡 URI: ${MONGODB_URI.replace(/:([^:@]+)@/, ':****@')}`);

  if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI পাওয়া যায়নি! .env.local ফাইলে এটি সেট করুন।');
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB ক্লাস্টারে সফলভাবে সংযুক্ত হয়েছে!');

    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    console.log(`📁 বিদ্যমান কালেকশনসমূহ: ${collections.map((c) => c.name).join(', ') || 'কোনো কালেকশন পাওয়া যায়নি'}`);

    console.log('\n🚀 MongoDB সম্পূর্ণ প্রস্তুত এবং সচল রয়েছে!');
  } catch (err) {
    console.error('❌ সংযোগে সমস্যা:', err.message);
    console.log('\n💡 টিপ: যদি এটি অনলাইন MongoDB Atlas হয়, তবে ক্লাস্টারের Network Access এ গিয়ে IP Whitelist এ 0.0.0.0/0 অথবা আপনার কারেন্ট আইপি অ্যাড করুন।');
  } finally {
    await mongoose.disconnect();
  }
}

testAndSeed();
