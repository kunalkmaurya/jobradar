import { NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { pendingRegistrations, users } from '@/db/schema';
import { hashPassword, isAllowedEmail } from '@/lib/auth';
import { sendRegistrationCodeEmail } from '@/lib/email';
import {
  generateRegistrationCode,
  hashRegistrationCode,
  OTP_LIFETIME_MS,
  OTP_RESEND_WAIT_MS,
} from '@/lib/registrationOtp';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = body.password;
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 255) : '';
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 255 ||
      typeof password !== 'string' ||
      password.length < 8 ||
      password.length > 128
    ) {
      return NextResponse.json(
        { success: false, error: 'Enter a valid email and a password of 8–128 characters.' },
        { status: 400 }
      );
    }
    if (!isAllowedEmail(email))
      return NextResponse.json(
        { success: false, error: 'This email is not authorized.' },
        { status: 403 }
      );
    if (!process.env.DATABASE_URL || !process.env.RESEND_API_KEY) {
      return NextResponse.json(
        { success: false, error: 'Email verification is temporarily unavailable.' },
        { status: 503 }
      );
    }

    const [existing] = await db
      .select({ passwordHash: users.passwordHash })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    if (existing?.passwordHash)
      return NextResponse.json(
        { success: false, error: 'An account with this email already exists. Please sign in.' },
        { status: 409 }
      );
    const [pending] = await db
      .select({ sentAt: pendingRegistrations.sentAt })
      .from(pendingRegistrations)
      .where(eq(pendingRegistrations.email, email))
      .limit(1);
    if (pending && Date.now() - pending.sentAt.getTime() < OTP_RESEND_WAIT_MS) {
      return NextResponse.json(
        { success: false, error: 'Please wait a minute before requesting another code.' },
        { status: 429 }
      );
    }

    const code = generateRegistrationCode();
    const codeHash = hashRegistrationCode(email, code);
    const values = {
      email,
      name: name || email.split('@')[0],
      passwordHash: await hashPassword(password),
      codeHash,
      expiresAt: new Date(Date.now() + OTP_LIFETIME_MS),
      sentAt: new Date(),
      attempts: 0,
    };
    await db.insert(pendingRegistrations).values(values).onConflictDoUpdate({
      target: pendingRegistrations.email,
      set: values,
    });
    if (!(await sendRegistrationCodeEmail(email, code))) {
      await db
        .delete(pendingRegistrations)
        .where(
          and(eq(pendingRegistrations.email, email), eq(pendingRegistrations.codeHash, codeHash))
        );
      return NextResponse.json(
        { success: false, error: 'Could not send the verification email. Please try again.' },
        { status: 503 }
      );
    }
    return NextResponse.json({ success: true, verificationRequired: true, email });
  } catch (error) {
    console.error('Registration start failed:', error);
    return NextResponse.json(
      { success: false, error: 'Could not start registration. Please try again.' },
      { status: 500 }
    );
  }
}
