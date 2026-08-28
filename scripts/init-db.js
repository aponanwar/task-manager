/**
 * Database Initialization Script (বাংলা ও ইংরেজি লগসহ)
 * ----------------------------------------------------
 * এই স্ক্রিপ্টটি লোকাল PostgreSQL ডাটাবেসে কানেক্ট করে 'taskDB' তৈরি করবে
 * এবং ইউজার (users) ও টাস্ক (tasks) টেবিল তৈরি করবে।
 */

const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

// .env.local ফাইল থেকে ভ্যারিয়েবল রিড করা (যদি থাকে)
function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env.local');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    envContent.split('\n').forEach(line => {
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

const dbUser = process.env.DB_USER || 'postgres';
const dbPassword = process.env.DB_PASSWORD || 'admin';
const dbHost = process.env.DB_HOST || 'localhost';
const dbPort = parseInt(process.env.DB_PORT || '5432', 10);
const dbName = process.env.DB_NAME || 'taskDB';

async function initDatabase() {
  console.log('🔄 PostgreSQL ডাটাবেজ ইনিশিয়ালাইজেশন শুরু হচ্ছে...');
  console.log(`📡 সংযোগ তথ্য: User=${dbUser}, Host=${dbHost}, Port=${dbPort}, Target DB=${dbName}`);

  // ধাপ ১: ডিফল্ট 'postgres' ডাটাবেসে কানেক্ট হয়ে টার্গেট ডাটাবেস আছে কি না চেক করা
  const rootClient = new Client({
    user: dbUser,
    password: dbPassword,
    host: dbHost,
    port: dbPort,
    database: 'postgres',
  });

  try {
    await rootClient.connect();
    console.log('✅ ডিফল্ট postgres ডাটাবেসে সফলভাবে সংযুক্ত হয়েছে!');

    // ডাটাবেস আছে কি না চেক
    const checkDbQuery = `SELECT 1 FROM pg_database WHERE lower(datname) = lower($1);`;
    const res = await rootClient.query(checkDbQuery, [dbName]);

    if (res.rowCount === 0) {
      console.log(`ℹ️ '${dbName}' ডাটাবেসটি পাওয়া যায়নি। নতুন তৈরি করা হচ্ছে...`);
      // CREATE DATABASE কমান্ডে প্যারামিটার ব্যবহার করা যায় না, তাই কোট করে নাম বসানো হয়
      await rootClient.query(`CREATE DATABASE "${dbName}";`);
      console.log(`🎉 '${dbName}' ডাটাবেস সফলভাবে তৈরি হয়েছে!`);
    } else {
      console.log(`✅ '${dbName}' ডাটাবেস ইতিমধ্যেই বিদ্যমান রয়েছে।`);
    }
  } catch (error) {
    console.error('❌ ডাটাবেস চেক/তৈরিতে ত্রুটি:', error.message);
    process.exit(1);
  } finally {
    await rootClient.end();
  }

  // ধাপ ২: তৈরি করা 'taskDB' ডাটাবেসে কানেক্ট হয়ে টেবিল তৈরি করা
  const appClient = new Client({
    user: dbUser,
    password: dbPassword,
    host: dbHost,
    port: dbPort,
    database: dbName,
  });

  try {
    await appClient.connect();
    console.log(`✅ '${dbName}' ডাটাবেসে সফলভাবে সংযুক্ত হয়েছে!`);

    // Users টেবিল তৈরি (Raw SQL)
    const createUsersTableQuery = `
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255),
        image TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;
    await appClient.query(createUsersTableQuery);
    console.log('✅ Users টেবিল সফলভাবে তৈরি বা যাচাই হয়েছে!');

    // Tasks টেবিল তৈরি (Raw SQL)
    const createTasksTableQuery = `
      CREATE TABLE IF NOT EXISTS tasks (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
        priority VARCHAR(50) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
        due_date DATE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;
    await appClient.query(createTasksTableQuery);
    console.log('✅ Tasks টেবিল সফলভাবে তৈরি বা যাচাই হয়েছে!');

    // পারফরম্যান্স ও দ্রুত সার্চের জন্য ইনডেক্স তৈরি
    await appClient.query(`CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);`);
    await appClient.query(`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);`);
    console.log('✅ ইনডেক্সসমূহ তৈরি হয়েছে!');

    console.log('\n🚀 সম্পূর্ণ ডাটাবেজ সেটআপ সফলভাবে সম্পন্ন হয়েছে!');
  } catch (error) {
    console.error('❌ টেবিল তৈরিতে ত্রুটি:', error.message);
    process.exit(1);
  } finally {
    await appClient.end();
  }
}

initDatabase();
