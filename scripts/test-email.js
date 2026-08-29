/**
 * Email & OTP Configuration Verification Script
 * -----------------------------------------------
 * ব্যবহারের নিয়ম:
 * node scripts/test-email.js your-email@gmail.com
 * অথবা:
 * npm run test:email your-email@gmail.com
 */

const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

// .env.local লোড করা
function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env.local');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    envContent.split('\n').forEach((line) => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const [key, ...values] = trimmed.split('=');
        if (key) {
          process.env[key.trim()] = values.join('=').trim();
        }
      }
    });
  }
}

loadEnv();

const targetEmail = process.argv[2] || process.env.SMTP_USER;

async function testEmailSetup() {
  console.log('\n======================================================');
  console.log('📧 Task Manager - Email OTP Configuration Tester');
  console.log('======================================================\n');

  const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const port = parseInt(process.env.SMTP_PORT || '465', 10);
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.replace(/\s+/g, '');
  const from = process.env.EMAIL_FROM || `"Task Manager" <${user}>`;

  console.log(`📡 SMTP Host: ${host}`);
  console.log(`🔌 SMTP Port: ${port}`);
  console.log(`👤 SMTP User: ${user || '❌ [NOT SET in .env.local]'}`);
  console.log(`🔑 SMTP Pass: ${pass ? '•••••••••••••••• (16-digit detected)' : '❌ [NOT SET in .env.local]'}`);
  console.log(`📤 Sending to: ${targetEmail || '❌ [No recipient email specified]'}\n`);

  if (!user || !pass) {
    console.error('❌ এরর: .env.local ফাইলে SMTP_USER অথবা SMTP_PASS সেট করা নেই!');
    console.log('\n📌 সমাধান:');
    console.log('১. .env.local ফাইলে আপনার জিমেইল দিন: SMTP_USER=your_email@gmail.com');
    console.log('২. গুগল অ্যাকাউন্ট থেকে ১৬ অক্ষরের App Password তৈরি করে দিন: SMTP_PASS=xxxx xxxx xxxx xxxx');
    console.log('৩. বিস্তারিত দেখুন: VERCEL_DEPLOYMENT_GUIDE.md\n');
    process.exit(1);
  }

  if (!targetEmail) {
    console.error('❌ অনুগ্রহ করে রিসিভার ইমেইল এড্রেস প্রদান করুন:');
    console.log('   npm run test:email your-email@gmail.com\n');
    process.exit(1);
  }

  const isGmail = host === 'smtp.gmail.com' || user.endsWith('@gmail.com');

  const transportOptions = isGmail
    ? {
        service: 'gmail',
        auth: { user, pass },
      }
    : {
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      };

  const transporter = nodemailer.createTransport(transportOptions);

  try {
    console.log('🔄 ধাপ ১: SMTP সার্ভার কানেকশন ভেরিফাই করা হচ্ছে...');
    await transporter.verify();
    console.log('✅ SMTP কানেকশন সফল ও অনুমোদিত!\n');

    console.log(`🔄 ধাপ ২: ${targetEmail} ঠিকানায় টেস্ট ওটিপি ইমেইল পাঠানো হচ্ছে...`);
    const testOtp = Math.floor(100000 + Math.random() * 900000).toString();

    const info = await transporter.sendMail({
      from,
      to: targetEmail,
      subject: '🔐 Test Password Reset OTP - Task Manager',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px; text-align: center;">
          <h2 style="color: #4f46e5; margin-bottom: 8px;">Task Manager</h2>
          <p style="color: #475569; font-size: 14px;">আপনার ইমেইল ওটিপি কনফিগারেশন সফলভাবে কাজ করছে! 🎉</p>
          <div style="margin: 24px 0; padding: 16px; background: #eef2ff; border-radius: 12px; font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #4338ca; font-family: monospace;">
            ${testOtp}
          </div>
          <p style="font-size: 12px; color: #94a3b8;">এই ওটিপি কোডটির মেয়াদ ১০ মিনিট।</p>
        </div>
      `,
    });

    console.log('🎉 অভিনন্দন! টেস্ট ইমেইল সফলভাবে পাঠানো হয়েছে!');
    console.log(`📬 Message ID: ${info.messageId}`);
    console.log(`📩 আপনার ${targetEmail} ইনবক্স বা স্প্যাম (Spam) ফোল্ডার চেক করুন।\n`);
  } catch (error) {
    console.error('\n❌ ইমেইল পাঠাতে ব্যর্থ হয়েছে:', error.message);
    if (error.message.includes('535') || error.message.includes('BadCredentials') || error.message.includes('Username and Password not accepted')) {
      console.log('\n💡 [জিমেইল সমাধান টিপ]:');
      console.log('১. আপনার জিমেইলে 2-Step Verification অন থাকতে হবে।');
      console.log('২. সাধারণ জিমেইল পাসওয়ার্ড দিয়ে SMTP কাজ করে না।');
      console.log('৩. myaccount.google.com/apppasswords এ গিয়ে "App Passwords" তৈরি করে সেই ১৬ অক্ষরের কোডটি SMTP_PASS হিসেবে দিতে হবে।');
    }
  }
}

testEmailSetup();
