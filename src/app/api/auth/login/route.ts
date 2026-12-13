import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { users } from '@/db/schema';
import {
  AUTH_COOKIE_NAME,
  comparePassword,
  createSessionToken,
  isAllowedEmail,
  resolveUserRole,
} from '@/lib/auth';
import { recordSignIn } from '@/lib/authActivity';
import { recordTelemetry } from '@/lib/telemetry';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = body.password;
    if (!email || typeof password !== 'string')
      return NextResponse.json(
        { success: false, error: 'Email and password are required.' },
        { status: 400 }
      );
    if (!isAllowedEmail(email))
      return NextResponse.json(
        { success: false, error: 'This email is not authorized.' },
        { status: 403 }
      );
    if (!process.env.DATABASE_URL)
      return NextResponse.json(
        { success: false, error: 'Sign-in is temporarily unavailable.' },
        { status: 503 }
      );

    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        role: users.role,
        passwordHash: users.passwordHash,
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    if (!user?.passwordHash || !(await comparePassword(password, user.passwordHash))) {
      return NextResponse.json(
        { success: false, error: 'Incorrect email or password.' },
        { status: 401 }
      );
    }

    const token = await createSessionToken({
      sub: user.id,
      email,
      name: user.name || email.split('@')[0],
      role: resolveUserRole(email, user.role),
    });
    await recordSignIn(request, { userId: user.id, email, method: 'password' });
    await recordTelemetry({
      name: 'login_succeeded',
      actorUserId: user.id,
      outcome: 'success',
      source: 'password',
      properties: { method: 'password' },
    });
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
    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, error: 'Sign-in failed. Please try again.' },
      { status: 500 }
    );
  }
}
