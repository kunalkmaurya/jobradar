import { NextResponse } from 'next/server';
import { and, eq, isNull, ne } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { publicJobs } from '@/db/schema';
import { getSessionFromCookies } from '@/lib/auth';
import { adminJobSchema } from '@/lib/adminJobSchema';

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getSessionFromCookies();
  if (session?.role !== 'admin' && session?.role !== 'superadmin') {
    return NextResponse.json({ success: false, error: 'Admin access required' }, { status: 403 });
  }
  const { id } = await context.params;
  if (!z.uuid().safeParse(id).success) {
    return NextResponse.json({ success: false, error: 'Invalid job ID' }, { status: 400 });
  }
  const parsed = adminJobSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: 'Enter a company, role, and valid job URL' },
      { status: 400 }
    );
  }
  const { company, role, link, location, exp } = parsed.data;
  const [duplicate] = await db
    .select({ id: publicJobs.id })
    .from(publicJobs)
    .where(and(eq(publicJobs.link, link), isNull(publicJobs.workspaceId), ne(publicJobs.id, id)))
    .limit(1);
  if (duplicate) {
    return NextResponse.json(
      { success: false, error: 'This public job link already exists' },
      { status: 409 }
    );
  }
  const updated = await db
    .update(publicJobs)
    .set({
      company,
      role,
      link,
      location: location || 'N/A',
      exp: exp || 'N/A',
      updatedAt: new Date(),
    })
    .where(and(eq(publicJobs.id, id), isNull(publicJobs.workspaceId)))
    .returning({ id: publicJobs.id });
  if (updated.length === 0) {
    return NextResponse.json({ success: false, error: 'Public job not found' }, { status: 404 });
  }
  return NextResponse.json({ success: true, data: updated[0] });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getSessionFromCookies();
  if (session?.role !== 'admin' && session?.role !== 'superadmin') {
    return NextResponse.json({ success: false, error: 'Admin access required' }, { status: 403 });
  }
  const { id } = await context.params;
  if (!z.uuid().safeParse(id).success) {
    return NextResponse.json({ success: false, error: 'Invalid job ID' }, { status: 400 });
  }
  const deleted = await db
    .delete(publicJobs)
    .where(and(eq(publicJobs.id, id), isNull(publicJobs.workspaceId)))
    .returning({ id: publicJobs.id });
  if (deleted.length === 0) {
    return NextResponse.json({ success: false, error: 'Public job not found' }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
