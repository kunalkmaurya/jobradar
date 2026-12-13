import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { users } from '@/db/schema';
import { getSessionFromCookies, isSuperAdminEmail, resolveUserRole } from '@/lib/auth';

const roleSchema = z.object({ role: z.enum(['user', 'admin']) });

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getSessionFromCookies();
  if (session?.role !== 'superadmin') {
    return NextResponse.json(
      { success: false, error: 'Superadmin access required' },
      { status: 403 }
    );
  }
  const { id } = await context.params;
  if (!z.uuid().safeParse(id).success) {
    return NextResponse.json({ success: false, error: 'Invalid account ID' }, { status: 400 });
  }
  const parsed = roleSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ success: false, error: 'Choose user or admin' }, { status: 400 });
  }
  if (id === session.sub) {
    return NextResponse.json(
      { success: false, error: 'You cannot change your own role' },
      { status: 403 }
    );
  }
  const [target] = await db
    .select({ email: users.email, role: users.role })
    .from(users)
    .where(eq(users.id, id))
    .limit(1);
  if (!target) {
    return NextResponse.json({ success: false, error: 'Account not found' }, { status: 404 });
  }
  if (
    isSuperAdminEmail(target.email) ||
    resolveUserRole(target.email, target.role) === 'superadmin'
  ) {
    return NextResponse.json(
      { success: false, error: 'Superadmin roles cannot be changed here' },
      { status: 403 }
    );
  }
  await db
    .update(users)
    .set({ role: parsed.data.role, updatedAt: new Date() })
    .where(eq(users.id, id));
  return NextResponse.json({ success: true, data: { role: parsed.data.role } });
}
