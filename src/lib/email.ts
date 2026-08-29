/**
 * Email & OTP Dispatcher Utility (Nodemailer)
 * -------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই মডিউলটি পাসওয়ার্ড রিসেট করার জন্য ৬-ডিজিটের OTP কোড ইমেইলে পাঠায়।
 * যদি SMTP তথ্য .env.local ফাইলে না থাকে, তবে ডেভেলপার যাতে সহজেই টেস্ট
 * করতে পারে সেজন্য টার্মিনাল কনসোলে ওটিপি প্রিন্ট করে দেখানো হয়।
 */

import nodemailer from 'nodemailer';

export async function sendOtpEmail(toEmail: string, otp: string): Promise<boolean> {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.EMAIL_FROM || '"Task Manager" <noreply@taskmanager.com>';

  // যদি SMTP ক্রেডেনশিয়ালস সেট করা থাকে, তবে আসল ইমেইল পাঠানো হবে
  if (host && user && pass) {
    try {
      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: {
          user,
          pass,
        },
      });

      await transporter.sendMail({
        from,
        to: toEmail,
        subject: '🔐 আপনার পাসওয়ার্ড রিসেট ওটিপি (Password Reset OTP)',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; rounded: 16px;">
            <h2 style="color: #4f46e5; text-align: center;">Task Manager</h2>
            <p>প্রিয় ব্যবহারকারী,</p>
            <p>আপনার Task Manager একাউন্টের পাসওয়ার্ড রিসেট করার জন্য একটি অনুরোধ পাওয়া গেছে। নিচে আপনার ৬-সংখ্যার ওটিপি (OTP) কোডটি দেওয়া হলো:</p>
            <div style="text-align: center; margin: 30px 0;">
              <span style="display: inline-block; font-size: 32px; font-weight: bold; letter-spacing: 6px; padding: 12px 24px; background: #eef2ff; color: #4338ca; border-radius: 12px; border: 2px dashed #6366f1;">
                ${otp}
              </span>
            </div>
            <p style="color: #64748b; font-size: 14px;">এই ওটিপি কোডটির মেয়াদ <strong>১০ মিনিট</strong>। আপনি যদি পাসওয়ার্ড রিসেটের অনুরোধ না করে থাকেন তবে এই ইমেইলটি উপেক্ষা করুন।</p>
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
            <p style="text-align: center; font-size: 12px; color: #94a3b8;">Task Manager Application</p>
          </div>
        `,
      });

      console.log(`📧 [EMAIL SENT] OTP successfully sent to ${toEmail}`);
      return true;
    } catch (err: any) {
      console.error('❌ [EMAIL ERROR] Failed to send email:', err.message);
    }
  }

  // ফলব্যাক: SMTP কনফিগার না থাকলে টার্মিনালে ওটিপি লগ করা যাতে টেস্টিং নিশ্চিত হয়
  console.log('\n======================================================');
  console.log(`🔐 [DEV MODE OTP] Email: ${toEmail} | OTP CODE: [ ${otp} ]`);
  console.log('⏰ মেয়াদ: ১০ মিনিট');
  console.log('======================================================\n');
  return true;
}
