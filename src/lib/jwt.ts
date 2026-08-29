/**
 * JSON Web Token (JWT) Utility Module
 * -----------------------------------
 * বাংলা ব্যাখ্যা:
 * এই মডিউলটিতে JWT টোকেন তৈরি (sign), যাচাইকরণ (verify) এবং ক্লায়েন্ট রিকোয়েস্ট থেকে
 * Bearer Token নিষ্কাশন করার জন্য ফাংশনালিটি অন্তর্ভুক্ত করা হয়েছে।
 * এর মাধ্যমে ওয়েব সেশনের পাশাপাশি মোবাইল অ্যাপ বা এক্সটার্নাল ক্লায়েন্টও Bearer JWT
 * ব্যবহার করে API কল করতে পারে।
 */

import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';

const JWT_SECRET =
  process.env.JWT_SECRET ||
  process.env.NEXTAUTH_SECRET ||
  'default_jwt_secret_task_manager_secure_2026';

export interface TokenPayload {
  id: string;
  email: string;
  name: string;
  role: string;
}

/**
 * নতুন JWT টোকেন জেনারেট করা
 * @param payload ইউজারের ডাটা (id, email, name, role)
 * @param expiresIn মেয়াদের সময়কাল (ডিফল্ট: ৭ দিন)
 */
export function signToken(payload: TokenPayload, expiresIn: string | number = '7d'): string {
  const options: SignOptions = {
    expiresIn: expiresIn as any,
  };
  return jwt.sign(payload, JWT_SECRET, options);
}

/**
 * প্রেরিত JWT টোকেন যাচাই ও ডিকোড করা
 * @param token JWT স্ট্রিং
 * @returns ডিকোড করা অবজেক্ট অথবা নাল
 */
export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload & TokenPayload;
    return {
      id: decoded.id,
      email: decoded.email,
      name: decoded.name,
      role: decoded.role,
    };
  } catch (error) {
    return null;
  }
}

/**
 * HTTP Request থেকে Authorization Bearer টোকেন এক্সট্র্যাক্ট করা
 */
export function extractTokenFromHeader(request: Request): string | null {
  const authHeader = request.headers.get('authorization') || request.headers.get('Authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7).trim();
  }
  return null;
}
