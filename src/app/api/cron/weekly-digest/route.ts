import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';
import nodemailer from 'nodemailer';

// Gmail SMTP transporter (uses App Password or app-specific password)
// Uses GMAIL_USER and GMAIL_PASS environment variables
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS,
  },
});

export async function GET(req: Request) {
  // Secure cron jobs with an authorization header
  const authHeader = req.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  const url = new URL(req.url);
  const email = url.searchParams.get('email') || process.env.GMAIL_USER;

  if (!email) {
    return NextResponse.json({ success: false, error: 'Missing recipient email' }, { status: 400 });
  }

  // TODO: Fetch this user's unread bookmarks and build a personalized HTML body
  await transporter.sendMail({
    from: `"MindShelf" <${process.env.GMAIL_USER}>`,
    to: email,
    subject: 'Haftalık Zihin Rafı Özetin 🧠',
    html: '<p>Geçen hafta kaydettiğin harika içerikleri hatırlatmak istedik...</p>',
  });

  return NextResponse.json({ success: true });
}


