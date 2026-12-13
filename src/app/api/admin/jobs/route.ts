import { NextResponse } from 'next/server';
import { eq, and, isNull } from 'drizzle-orm';
import { db } from '@/db';
import { publicJobs } from '@/db/schema';
import { getSessionFromCookies } from '@/lib/auth';
import { adminJobSchema } from '@/lib/adminJobSchema';

export async function POST(request: Request) {
  const session = await getSessionFromCookies();
  if (session?.role !== 'admin' && session?.role !== 'superadmin') {
    return NextResponse.json({ success: false, error: 'Admin access required' }, { status: 403 });
  }
  const parsed = adminJobSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: 'Enter a company, role, and valid job URL' },
      { status: 400 }
    );
  }
  const { company, role, link, location, exp } = parsed.data;
  const [existing] = await db
    .select({ id: publicJobs.id })
    .from(publicJobs)
    .where(and(eq(publicJobs.link, link), isNull(publicJobs.workspaceId)))
    .limit(1);
  if (existing) {
    return NextResponse.json(
      { success: false, error: 'This public job link already exists' },
      { status: 409 }
    );
  }
  const [job] = await db
    .insert(publicJobs)
    .values({
      company,
      role,
      link,
      location: location || 'N/A',
      exp: exp || 'N/A',
      source: 'admin',
      postedBy: session.sub,
    })
    .returning({ id: publicJobs.id });
  return NextResponse.json({ success: true, data: job }, { status: 201 });
}
