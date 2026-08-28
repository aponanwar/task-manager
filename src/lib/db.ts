/**
 * Database Connection Module (Raw PostgreSQL)
 * --------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই ফাইলটিতে কোনো ORM (যেমন Prisma/Drizzle) ছাড়াই সরাসরি 'pg' (node-postgres)
 * লাইব্রেরি ব্যবহার করে কানেকশন পুল (Connection Pool) তৈরি করা হয়েছে।
 *
 * কেন Connection Pool ব্যবহার করা হয়?
 * - প্রতিবার ডাটাবেস রিকোয়েস্টে নতুন কানেকশন ওপেন-ক্লোজ করার চেয়ে একটি পুল
 *   থেকে কানেকশন রি-ইউজ করা অনেক বেশি দ্রুত ও ইফিশিয়েন্ট।
 */

import { Pool, QueryResult, QueryResultRow } from 'pg';

// গ্লোবাল ভ্যারিয়েবল ডিক্লেয়ারেশন (Next.js hot-reload এ একাধিক পুল তৈরি ঠেকাতে)
declare global {
  // eslint-disable-next-line no-var
  var _pgPool: Pool | undefined;
}

const poolConfig = {
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME || 'taskDB',
  max: 20, // সর্বোচ্চ ২০টি কনকারেন্ট কানেকশন
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
};

// Next.js ডেভেলপমেন্ট সার্ভারে সিঙ্গেলটন প্যাটার্ন রক্ষা করা
const pool: Pool = global._pgPool || new Pool(poolConfig);

if (process.env.NODE_ENV !== 'production') {
  global._pgPool = pool;
}

/**
 * নিরাপদ Raw SQL কোয়েরি চালানোর হেল্পার ফাংশন
 * @param text SQL কোয়েরি স্ট্রিং (যেমন: 'SELECT * FROM users WHERE email = $1')
 * @param params প্যারামিটার অ্যারে (SQL Injection প্রতিরোধ করার জন্য $1, $2 ইত্যাদি দিয়ে পাস করতে হবে)
 */
export async function query<T extends QueryResultRow = any>(
  text: string,
  params?: any[]
): Promise<QueryResult<T>> {
  const start = Date.now();
  try {
    const res = await pool.query<T>(text, params);
    const duration = Date.now() - start;
    if (process.env.NODE_ENV === 'development') {
      console.log(`[SQL Query] Executed: ${text} | Duration: ${duration}ms | Rows: ${res.rowCount}`);
    }
    return res;
  } catch (error) {
    console.error(`[SQL Error] Failed Query: ${text}`, error);
    throw error;
  }
}

export default pool;
