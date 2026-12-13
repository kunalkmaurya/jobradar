import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { resumes } from '@/db/schema';
import { getSessionFromCookies } from '@/lib/auth';
import { pdfResponse } from '@/lib/resumes';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSessionFromCookies();
  if (!session) return new Response('Sign in required', { status: 401 });
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response('Invalid resume', { status: 400 });
  try {
    const [resume] = await db
      .select()
      .from(resumes)
      .where(and(eq(resumes.id, id), eq(resumes.userId, session.sub)))
      .limit(1);
    if (!resume) return new Response('Resume not found', { status: 404 });
    return pdfResponse(resume, new URL(request.url).searchParams.get('download') === '1');
  } catch {
    return new Response('Could not load resume', { status: 500 });
  }
}
