import { NextResponse } from 'next/server';
import { and, desc, eq, isNull } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { jobApplications } from '@/db/applicationSchema';
import { publicJobs, resumes } from '@/db/schema';
import { getSessionFromCookies } from '@/lib/auth';

const applicationSchema = z.object({
  jobId: z.uuid(),
  resumeId: z.uuid(),
  coverNote: z.string().trim().max(2000).default(''),
});

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) return NextResponse.json({ error: 'Sign in required' }, { status: 401 });
  try {
    const applications = await db
      .select({
        id: jobApplications.id,
        jobId: jobApplications.publicJobId,
        status: jobApplications.status,
        createdAt: jobApplications.createdAt,
      })
      .from(jobApplications)
      .where(eq(jobApplications.userId, session.sub))
      .orderBy(desc(jobApplications.createdAt));
    return NextResponse.json({ applications }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Could not load applications' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getSessionFromCookies();
  if (!session) return NextResponse.json({ error: 'Sign in required' }, { status: 401 });
  const parsed = applicationSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: 'Choose a job and resume' }, { status: 400 });
  const { jobId, resumeId, coverNote } = parsed.data;
  try {
    const [[job], [resume]] = await Promise.all([
      db
        .select({ id: publicJobs.id })
        .from(publicJobs)
        .where(and(eq(publicJobs.id, jobId), isNull(publicJobs.workspaceId)))
        .limit(1),
      db
        .select({ fileName: resumes.fileName, pdfBase64: resumes.pdfBase64 })
        .from(resumes)
        .where(and(eq(resumes.id, resumeId), eq(resumes.userId, session.sub)))
        .limit(1),
    ]);
    if (!job) return NextResponse.json({ error: 'Public job not found' }, { status: 404 });
    if (!resume)
      return NextResponse.json({ error: 'Choose one of your saved resumes' }, { status: 400 });
    const [application] = await db
      .insert(jobApplications)
      .values({
        publicJobId: jobId,
        userId: session.sub,
        resumeFileName: resume.fileName,
        resumePdfBase64: resume.pdfBase64,
        coverNote,
      })
      .returning({ id: jobApplications.id });
    return NextResponse.json({ application }, { status: 201 });
  } catch (error) {
    if ((error as { code?: string }).code === '23505')
      return NextResponse.json({ error: 'You have already applied to this job' }, { status: 409 });
    return NextResponse.json({ error: 'Could not submit application' }, { status: 500 });
  }
}
