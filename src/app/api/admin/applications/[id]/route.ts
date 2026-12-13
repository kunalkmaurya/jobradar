import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { jobApplications } from '@/db/applicationSchema';
import { getSessionFromCookies } from '@/lib/auth';

const reviewSchema = z.object({
  status: z.enum(['new', 'reviewing', 'shortlisted', 'rejected']),
  reviewerNotes: z.string().trim().max(5000),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSessionFromCookies();
  if (session?.role !== 'admin' && session?.role !== 'superadmin')
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  const { id } = await params;
  if (!z.uuid().safeParse(id).success)
    return NextResponse.json({ error: 'Invalid application' }, { status: 400 });
  const parsed = reviewSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: 'Invalid review details' }, { status: 400 });
  try {
    const [updated] = await db
      .update(jobApplications)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(jobApplications.id, id))
      .returning({ id: jobApplications.id });
    if (!updated) return NextResponse.json({ error: 'Application not found' }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Could not save review' }, { status: 500 });
  }
}
