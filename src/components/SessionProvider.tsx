'use client';

/**
 * NextAuth Client Session Provider
 * --------------------------------
 * বাংলা ব্যাখ্যা:
 * Next.js App Router এ ক্লায়েন্ট কম্পোনেন্টে useSession() হুক ব্যবহারের জন্য
 * এই প্রোভাইডার কম্পোনেন্ট দিয়ে অ্যাপ্লিকেশন র‍্যাপ করা হয়।
 */

import { SessionProvider as NextAuthSessionProvider } from 'next-auth/react';
import React from 'react';

export default function SessionProvider({ children }: { children: React.ReactNode }) {
  return <NextAuthSessionProvider>{children}</NextAuthSessionProvider>;
}
