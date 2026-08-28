/**
 * NextAuth Route Handler (App Router)
 * -----------------------------------
 * বাংলা ব্যাখ্যা:
 * এটি Next.js App Router এর জন্য NextAuth এর মূল হ্যান্ডলার।
 * সমস্ত অথেনটিকেশন রিকোয়েস্ট (লগইন, লগআউট, গুগল ও-অথ কলব্যাক, সেশন চেক)
 * এই হ্যান্ডলারটির মাধ্যমে প্রসেস হয়।
 */

import NextAuth from 'next-auth';
import { authOptions } from '@/lib/auth';

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
