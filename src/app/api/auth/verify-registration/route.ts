import { NextResponse } from 'next/server';
import { and, eq, gt, isNull, lt, sql } from 'drizzle-orm';
import { db } from '@/db';
import { pendingRegistrations, users } from '@/db/schema';
import { AUTH_COOKIE_NAME, createSessionToken, isAllowedEmail, resolveUserRole } from '@/lib/auth';
import { matchesRegistrationCode, OTP_MAX_ATTEMPTS } from '@/lib/registrationOtp';
import { recordSignIn } from '@/lib/authActivity';
import { sendWelcomeEmail } from '@/lib/email';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const code = typeof body.code === 'string' ? body.code.trim() : '';
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !/^\d{6}$/.test(code) ||
      !isAllowedEmail(email)
    ) {
      return NextResponse.json(
        { success: false, error: 'Enter the six-digit code sent to your email.' },
        { status: 400 }
      );
    }
    if (!process.env.DATABASE_URL)
      return NextResponse.json(
        { success: false, error: 'Verification is unavailable.' },
        { status: 503 }
      );

    const [pending] = await db
      .update(pendingRegistrations)
      .set({ attempts: sql`${pendingRegistrations.attempts} + 1` })
      .where(
        and(
          eq(pendingRegistrations.email, email),
          gt(pendingRegistrations.expiresAt, new Date()),
          lt(pendingRegistrations.attempts, OTP_MAX_ATTEMPTS)
        )
      )
      .returning();
    if (!pending)
      return NextResponse.json(
        { success: false, error: 'Code expired or too many attempts. Request a new code.' },
        { status: 400 }
      );
    if (!matchesRegistrationCode(email, code, pending.codeHash)) {
      return NextResponse.json(
        { success: false, error: 'Incorrect code. Please try again.' },
        { status: 400 }
      );
    }

    const [consumed] = await db
      .delete(pendingRegistrations)
      .where(
        and(
          eq(pendingRegistrations.email, email),
          eq(pendingRegistrations.codeHash, pending.codeHash)
        )
      )
      .returning();
    if (!consumed)
      return NextResponse.json(
        { success: false, error: 'Code already used. Request a new code.' },
        { status: 409 }
      );

    const [existing] = await db
      .select({ id: users.id, role: users.role, passwordHash: users.passwordHash })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    let userId: string;
    const role = resolveUserRole(email, existing?.role);
    if (existing) {
      if (existing.passwordHash)
        return NextResponse.json(
          { success: false, error: 'Account already exists. Please sign in.' },
          { status: 409 }
        );
      const [updated] = await db
        .update(users)
        .set({
          name: consumed.name,
          passwordHash: consumed.passwordHash,
          role,
          updatedAt: new Date(),
        })
        .where(and(eq(users.id, existing.id), isNull(users.passwordHash)))
        .returning({ id: users.id });
      if (!updated)
        return NextResponse.json(
          { success: false, error: 'Account already exists. Please sign in.' },
          { status: 409 }
        );
      userId = updated.id;
    } else {
      const [created] = await db
        .insert(users)
        .values({ email, name: consumed.name, passwordHash: consumed.passwordHash, role })
        .returning({ id: users.id });
      userId = created.id;
    }

    const token = await createSessionToken({ sub: userId, email, name: consumed.name, role });
    await recordSignIn(request, { userId, email, method: 'password' });
    const response = NextResponse.json({ success: true, redirect: '/dashboard' });
    response.cookies.set({
      name: AUTH_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    void sendWelcomeEmail({
      to: email,
      userName: consumed.name,
      dashboardUrl: `${appUrl}/dashboard`,
    }).catch((error) => console.warn('Welcome email failed:', error));
    return response;
  } catch (error) {
    console.error('Registration verification failed:', error);
    return NextResponse.json(
      { success: false, error: 'Could not verify registration. Please try again.' },
      { status: 500 }
    );
  }
}
