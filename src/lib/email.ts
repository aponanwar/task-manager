/**
 * Email & OTP Dispatcher Utility (Nodemailer)
 * -------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই মডিউলটি পাসওয়ার্ড রিসেট করার জন্য ৬-ডিজিটের OTP কোড ব্যবহারকারীর ইমেইলে পাঠায়।
 *
 * ফিচারসমূহ:
 * ১. Gmail, Outlook বা যেকোনো কাস্টম SMTP সার্ভার সাপোর্ট।
 * ২. গুগল অ্যাপ পাসওয়ার্ডে (Google App Password) স্পেস থাকলে তা স্বয়ংক্রিয়ভাবে ক্লিন করে নেওয়া।
 * ৩. দৃষ্টিনন্দন ও রেসপন্সিভ HTML ওটিপি ইমেইল টেমপ্লেট।
 * ৪. ডেভ মোড ফলব্যাক: যদি SMTP তথ্য না থাকে, তবে টার্মিনাল কনসোলে ওটিপি লগ করা।
 */

import nodemailer from 'nodemailer';

export async function sendOtpEmail(toEmail: string, otp: string): Promise<boolean> {
  const host = process.env.SMTP_HOST?.trim();
  const port = parseInt(process.env.SMTP_PORT || '465', 10);
  const user = process.env.SMTP_USER?.trim();
  // গুগল অ্যাপ পাসওয়ার্ডের ফাঁকা স্থান (spaces) দূর করা
  const pass = process.env.SMTP_PASS?.replace(/\s+/g, '');
  const from = process.env.EMAIL_FROM || `"Task Manager" <${user || 'noreply@taskmanager.com'}>`;

  // যদি SMTP ক্রেডেনশিয়ালস সেট করা থাকে, তবে আসল ইমেইল পাঠানো হবে
  if (user && pass) {
    try {
      const isGmail = host === 'smtp.gmail.com' || user.endsWith('@gmail.com');

      const transportOptions: nodemailer.TransportOptions = isGmail
        ? ({
            service: 'gmail',
            auth: { user, pass },
          } as any)
        : ({
            host: host || 'smtp.gmail.com',
            port,
            secure: port === 465,
            auth: { user, pass },
          } as any);

      const transporter = nodemailer.createTransport(transportOptions);

      await transporter.sendMail({
        from,
        to: toEmail,
        subject: '🔐 Your Password Reset OTP - Task Manager',
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 20px; }
              .container { max-width: 540px; margin: 0 auto; background-color: #ffffff; border-radius: 20px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
              .header { background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); padding: 32px 24px; text-align: center; color: #ffffff; }
              .header h1 { margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px; }
              .content { padding: 32px 28px; color: #334155; }
              .greeting { font-size: 16px; font-weight: 600; margin-bottom: 12px; }
              .message { font-size: 14px; line-height: 1.6; color: #64748b; margin-bottom: 24px; }
              .otp-box { text-align: center; margin: 28px 0; padding: 18px; background: #eef2ff; border-radius: 16px; border: 2px dashed #6366f1; }
              .otp-code { font-size: 36px; font-weight: 900; letter-spacing: 8px; color: #4338ca; font-family: monospace; display: inline-block; }
              .expiry { font-size: 13px; color: #e11d48; font-weight: 600; text-align: center; margin-top: 8px; }
              .warning { background-color: #f8fafc; border-left: 4px solid #cbd5e1; padding: 12px 16px; font-size: 12px; color: #64748b; margin-top: 24px; border-radius: 0 8px 8px 0; }
              .footer { border-top: 1px solid #f1f5f9; padding: 20px; text-align: center; font-size: 12px; color: #94a3b8; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>Task Manager</h1>
              </div>
              <div class="content">
                <div class="greeting">Hello,</div>
                <div class="message">
                  We received a request to reset the password for your Task Manager account.
                  Please use the 6-digit verification code below to complete the reset process:
                </div>
                <div class="otp-box">
                  <div class="otp-code">${otp}</div>
                  <div class="expiry">⏰ Valid for 10 minutes only</div>
                </div>
                <div class="warning">
                  <strong>Security Tip:</strong> Never share this OTP with anyone. If you did not request a password reset, you can safely ignore this email.
                </div>
              </div>
              <div class="footer">
                &copy; ${new Date().getFullYear()} Task Manager Application. All rights reserved.
              </div>
            </div>
          </body>
          </html>
        `,
      });

      console.log(`📧 [EMAIL SENT] Password reset OTP successfully sent to ${toEmail}`);
      return true;
    } catch (err: any) {
      console.error('❌ [EMAIL ERROR] Failed to send email via SMTP:', err.message);
      // এরর হলে টার্মিনালে লগ করা যাতে ডেভেলপার অবিলম্বে বুঝতে পারে
      console.log(`💡 Tip: If using Gmail, make sure you generated a 16-character 'App Password' from myaccount.google.com/apppasswords`);
    }
  }

  // ফলব্যাক: SMTP কনফিগার না থাকলে টার্মিনালে ওটিপি লগ করা যাতে লোকাল টেস্টিং বাধা না পায়
  console.log('\n======================================================');
  console.log(`🔐 [DEV MODE OTP] Email: ${toEmail} | OTP CODE: [ ${otp} ]`);
  console.log('⏰ মেয়াদ: ১০ মিনিট');
  console.log('💡 To send real emails, add SMTP_USER & SMTP_PASS in .env.local');
  console.log('======================================================\n');
  return true;
}
