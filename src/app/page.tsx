/**
 * Home / Landing Page (হোম পেইজ - Server Guard + i18n Client)
 * -----------------------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই পেইজটি ভিজিট করলে যদি ইউজার ইতিমধ্যে লগইন করা থাকে, তবে স্বয়ংক্রিয়ভাবে
 * /dashboard এ রিডাইরেক্ট করে। অন্যথায় i18n সম্বলিত HomeClient রেন্ডার করে।
 */

import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import HomeClient from '@/components/HomeClient';

export default async function HomePage() {
  const session = await getServerSession(authOptions);

  if (session?.user) {
    redirect('/dashboard');
  }

  return <HomeClient />;
}
