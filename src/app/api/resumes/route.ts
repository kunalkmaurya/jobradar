import { randomBytes } from 'node:crypto';
import { Buffer } from 'node:buffer';
import { NextResponse } from 'next/server';
import { count, desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { resumes } from '@/db/schema';
import { getSessionFromCookies } from '@/lib/auth';
import { MAX_RESUME_BYTES, MAX_RESUMES } from '@/lib/resumeConfig';
import { resumeMetadata } from '@/lib/resumes';

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) return NextResponse.json({ error: 'Sign in required' }, { status: 401 });
  try {
    const rows = await db
      .select({
        id: resumes.id,
        title: resumes.title,
        role: resumes.role,
        fileName: resumes.fileName,
        fileSize: resumes.fileSize,
        shareToken: resumes.shareToken,
        createdAt: resumes.createdAt,
      })
      .from(resumes)
      .where(eq(resumes.userId, session.sub))
      .orderBy(desc(resumes.createdAt));
    return NextResponse.json(
      { resumes: rows.map(resumeMetadata) },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return NextResponse.json({ error: 'Could not load resumes' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getSessionFromCookies();
  if (!session) return NextResponse.json({ error: 'Sign in required' }, { status: 401 });
  try {
    const form = await request.formData();
    const file = form.get('file');
    const title = String(form.get('title') || '')
      .trim()
      .replace(/\s+/g, ' ');
    const role = String(form.get('role') || '')
      .trim()
      .replace(/\s+/g, ' ');
    if (!(file instanceof File) || !title || !role || title.length > 120 || role.length > 80) {
      return NextResponse.json({ error: 'Add a PDF, title, and role category' }, { status: 400 });
    }
    if (file.size === 0 || file.size > MAX_RESUME_BYTES || file.type !== 'application/pdf') {
      return NextResponse.json({ error: 'Choose a PDF smaller than 2 MB' }, { status: 400 });
    }
    const bytes = Buffer.from(await file.arrayBuffer());
    if (bytes.subarray(0, 5).toString() !== '%PDF-') {
      return NextResponse.json({ error: 'The selected file is not a valid PDF' }, { status: 400 });
    }
    const [total] = await db
      .select({ count: count() })
      .from(resumes)
      .where(eq(resumes.userId, session.sub));
    if (Number(total?.count || 0) >= MAX_RESUMES) {
      return NextResponse.json({ error: 'You can keep up to 20 resumes' }, { status: 400 });
    }
    const [created] = await db
      .insert(resumes)
      .values({
        userId: session.sub,
        title,
        role,
        fileName: file.name.slice(0, 255),
        fileSize: bytes.length,
        pdfBase64: bytes.toString('base64'),
        shareToken: randomBytes(24).toString('hex'),
      })
      .returning();
    return NextResponse.json({ resume: resumeMetadata(created) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Could not upload resume' }, { status: 500 });
  }
}
