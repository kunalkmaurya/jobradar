import Link from 'next/link';
import { notFound } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { resumes } from '@/db/schema';

export const metadata = { robots: { index: false, follow: false } };
export const instant = false;

export default async function PublicResumePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[0-9a-f]{48}$/.test(token)) notFound();
  const [resume] = await db
    .select({ title: resumes.title, role: resumes.role })
    .from(resumes)
    .where(eq(resumes.shareToken, token))
    .limit(1);
  if (!resume) notFound();

  return (
    <main className="flex min-h-screen flex-col bg-(--bg-app) text-(--text-primary)">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-(--border-subtle) bg-(--bg-surface) px-5 py-4">
        <div>
          <p className="text-xs font-medium text-(--text-muted)">Job Radar resume</p>
          <h1 className="text-lg font-semibold">{resume.title}</h1>
          <p className="text-xs text-(--text-secondary)">{resume.role}</p>
        </div>
        <a
          href={`/api/public/resumes/${token}/file`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-md border border-(--border-subtle) px-3 py-2 text-sm font-medium hover:bg-(--bg-surface-hover)"
        >
          Open PDF
        </a>
      </header>
      <iframe
        title={`${resume.title} PDF`}
        src={`/api/public/resumes/${token}/file`}
        className="min-h-[75vh] w-full flex-1 border-0"
      />
      <footer className="border-t border-(--border-subtle) px-5 py-3 text-xs text-(--text-muted)">
        <Link href="/">Job Radar</Link>
      </footer>
    </main>
  );
}
