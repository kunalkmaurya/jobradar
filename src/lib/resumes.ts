import { Buffer } from 'node:buffer';
import type { Resume } from '@/db/schema';

export function resumeMetadata(resume: Omit<Resume, 'pdfBase64' | 'userId'>) {
  return {
    id: resume.id,
    title: resume.title,
    role: resume.role,
    fileName: resume.fileName,
    fileSize: resume.fileSize,
    shareToken: resume.shareToken,
    createdAt: resume.createdAt,
  };
}

export function pdfResponse(resume: Pick<Resume, 'pdfBase64' | 'fileName'>, download = false) {
  const pdf = Buffer.from(resume.pdfBase64, 'base64');
  const fileName = resume.fileName.replace(/[^a-zA-Z0-9._ -]/g, '_').replace(/"/g, '_');
  return new Response(new Uint8Array(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `${download ? 'attachment' : 'inline'}; filename="${fileName}"`,
      'Content-Length': String(pdf.length),
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}
