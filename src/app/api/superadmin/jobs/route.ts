import { NextResponse } from 'next/server';
import { and, inArray, isNull, lt, gte } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { publicJobs } from '@/db/schema';
import { getSessionFromCookies } from '@/lib/auth';

const requestSchema = z.discriminatedUnion('mode', [
  z.object({ mode: z.literal('selected'), ids: z.array(z.uuid()).min(1).max(500) }),
  z.object({ mode: z.literal('range'), start: z.iso.datetime(), end: z.iso.datetime() }),
  z.object({ mode: z.literal('older'), before: z.iso.datetime() }),
]);

export async function DELETE(request: Request) {
  const session = await getSessionFromCookies();
  if (session?.role !== 'superadmin') {
    return NextResponse.json(
      { success: false, error: 'Super admin access required' },
      { status: 403 }
    );
  }
  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ success: false, error: 'Invalid cleanup request' }, { status: 400 });
  }
  const input = parsed.data;
  const now = new Date();
  let condition;
  if (input.mode === 'selected') {
    condition = inArray(publicJobs.id, input.ids);
  } else if (input.mode === 'older') {
    const before = new Date(input.before);
    if (before > now)
      return NextResponse.json({ success: false, error: 'Choose a past date' }, { status: 400 });
    condition = lt(publicJobs.createdAt, before);
  } else {
    const start = new Date(input.start);
    const end = new Date(input.end);
    if (start >= end || start > now || end.getTime() - start.getTime() > 32 * 86400000) {
      return NextResponse.json({ success: false, error: 'Invalid date range' }, { status: 400 });
    }
    condition = and(gte(publicJobs.createdAt, start), lt(publicJobs.createdAt, end));
  }
  try {
    const deleted = await db
      .delete(publicJobs)
      .where(and(isNull(publicJobs.workspaceId), condition))
      .returning({ id: publicJobs.id });
    return NextResponse.json({ success: true, deleted: deleted.length });
  } catch (error) {
    console.error('[Superadmin jobs cleanup]', error);
    return NextResponse.json({ success: false, error: 'Could not delete jobs' }, { status: 500 });
  }
}
