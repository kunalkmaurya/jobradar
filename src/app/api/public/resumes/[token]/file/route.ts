import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { resumes } from '@/db/schema';
import { pdfResponse } from '@/lib/resumes';

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[0-9a-f]{48}$/.test(token)) return new Response('Resume not found', { status: 404 });
  try {
    const [resume] = await db.select().from(resumes).where(eq(resumes.shareToken, token)).limit(1);
    if (!resume) return new Response('Resume not found', { status: 404 });
    return pdfResponse(resume);
  } catch {
    return new Response('Could not load resume', { status: 500 });
  }
}
