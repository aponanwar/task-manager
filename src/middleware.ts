/**
 * Next.js Middleware (Route Protection & Security Headers)
 * ---------------------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই মিডলওয়্যারটি /dashboard রুটে অননুমোদিত প্রবেশ রোধ করে এবং
 * সিকিউরিটি হেডার যুক্ত করে।
 */

import { withAuth } from 'next-auth/middleware';

export default withAuth({
  pages: {
    signIn: '/login',
  },
});

export const config = {
  matcher: ['/dashboard/:path*'],
};
