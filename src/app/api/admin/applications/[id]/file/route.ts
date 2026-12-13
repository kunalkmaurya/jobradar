import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { jobApplications } from '@/db/applicationSchema';
import { getSessionFromCookies } from '@/lib/auth';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSessionFromCookies();
  if (session?.role !== 'admin' && session?.role !== 'superadmin')
    return new Response('Admin access required', { status: 403 });
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response('Invalid application', { status: 400 });
  try {
    const [application] = await db
      .select({
        fileName: jobApplications.resumeFileName,
        pdfBase64: jobApplications.resumePdfBase64,
      })
      .from(jobApplications)
      .where(eq(jobApplications.id, id))
      .limit(1);
    if (!application) return new Response('Application not found', { status: 404 });
    const pdf = Buffer.from(application.pdfBase64, 'base64');
    const fileName = application.fileName.replace(/[^a-zA-Z0-9._ -]/g, '_').replace(/"/g, '_');
    return new Response(new Uint8Array(pdf), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="${fileName}"`,
        'Content-Length': String(pdf.length),
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return new Response('Could not load resume', { status: 500 });
  }
}
