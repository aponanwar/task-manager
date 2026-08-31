import type { NextConfig } from "next";
import path from "path";

/**
 * Enterprise HTTP Security Headers
 * --------------------------------
 * বাংলা ব্যাখ্যা:
 * এই হেডারগুলো ব্রাউজার লেভেলে ক্ষতিকর স্ক্রিপ্ট (XSS), ক্লিকজ্যাকিং (Clickjacking),
 * এবং ডাটা ইন্টারসেপশন থেকে পুরো অ্যাপ্লিকেশনকে সুরক্ষিত রাখে।
 */
const securityHeaders = [
  // ডিএনএস প্রিফেচিং সক্ষম করে দ্রুত পেজ লোড নিশ্চিত করা
  {
    key: "X-DNS-Prefetch-Control",
    value: "on",
  },
  // এইচটিটিপিএস (HTTPS) বাধ্যতামূলক করে (HSTS)
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  // ক্লিকজ্যাকিং আক্রমণ প্রতিহত করতে অন্য সাইটে iframe ব্লকিং
  {
    key: "X-Frame-Options",
    value: "SAMEORIGIN",
  },
  // ব্রাউজার যাতে এক্সিকিউটেবল ফাইলকে অন্য ফরম্যাটে কনভার্ট না করতে পারে (MIME sniffing প্রতিরোধ)
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  // রেফারার প্রাইভেসি পলিসি
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  // হার্ডওয়্যার পারমিশন পলিসি (ক্যামেরা শুধুমাত্র নিজের ডোমেইনে অনুমোদিত, মাইক্রোফোন বা লোকেশন সম্পূর্ণ ব্লক)
  {
    key: "Permissions-Policy",
    value: "camera=(self), microphone=(), geolocation=(), browsing-topics=()",
  },
  // কনটেন্ট সিকিউরিটি পলিসি (CSP): শুধুমাত্র অনুমোদিত সোর্স থেকেই মিডিয়া ও স্ক্রিপ্ট লোড হতে দেয়
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https://res.cloudinary.com https://images.unsplash.com https://*.googleusercontent.com https://avatars.githubusercontent.com",
      "media-src 'self' blob:",
      "font-src 'self' data:",
      "connect-src 'self' data: blob: https://api.cloudinary.com https://*.cloudinary.com",
      "frame-ancestors 'self'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
