/**
 * Authentication & Authorization Helper (Dual Auth: JWT Bearer & Session Cookie)
 * ---------------------------------------------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই হেল্পারটি রিকোয়েস্ট থেকে অথেনটিকেশন ডাটা সংগ্রহ করে।
 * এটি প্রথমে Authorization Header এ Bearer JWT টোকেন খোঁজে; না পেলে NextAuth এর
 * সেশন কুকি চেক করে। ফলে একই API ব্রাউজার এবং মোবাইল/পোস্টম্যান উভয় জায়গা থেকেই
 * নির্বিঘ্নে কাজ করে।
 */

import { getServerSession } from 'next-auth';
import { authOptions } from './auth';
import { extractTokenFromHeader, verifyToken, TokenPayload } from './jwt';

export async function getAuthUser(request: Request): Promise<TokenPayload | null> {
  // ১. Bearer JWT টোকেন চেক করা (Mobile / API Clients)
  const bearerToken = extractTokenFromHeader(request);
  if (bearerToken) {
    const verified = verifyToken(bearerToken);
    if (verified) {
      return verified;
    }
  }

  // ২. NextAuth সেশন কুকি চেক করা (Web Browser)
  const session = await getServerSession(authOptions);
  if (session && session.user && session.user.id) {
    return {
      id: session.user.id,
      email: session.user.email || '',
      name: session.user.name || '',
      role: session.user.role || 'member',
    };
  }

  return null;
}
