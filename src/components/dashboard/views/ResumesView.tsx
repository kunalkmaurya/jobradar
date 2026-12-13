'use client';

import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { copyText } from '@/lib/copyText';
import { ResumePreview } from '../resumes/ResumePreview';
import { ResumeUploadDialog } from '../resumes/ResumeUploadDialog';
import { ResumeVersionTabs } from '../resumes/ResumeVersionTabs';
import { ResumesShimmer } from '../shimmer/ResumesShimmer';
import { useResumes } from '../resumes/useResumes';

export function ResumesView() {
  const { resumes, selectedId, setSelectedId, loading, busy, error, upload, remove } = useResumes();
  const [role, setRole] = useState('All resumes');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedPdfId, setCopiedPdfId] = useState<string | null>(null);
  const [copyError, setCopyError] = useState('');
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const roles = useMemo(() => [...new Set(resumes.map((item) => item.role))].sort(), [resumes]);
  const visible = role === 'All resumes' ? resumes : resumes.filter((item) => item.role === role);
  const selected = visible.find((item) => item.id === selectedId) || visible[0];

  const copyLink = async () => {
    if (!selected) return;
    const url = `${window.location.origin}/resume/${selected.shareToken}`;
    if (await copyText(url)) {
      setCopiedId(selected.id);
      setCopyError('');
    } else {
      setCopyError('Could not copy the link. Open it and copy the address from your browser.');
    }
  };
  const copyPdf = async () => {
    if (!selected) return;
    const url = `${window.location.origin}/api/public/resumes/${selected.shareToken}/file`;
    if (await copyText(url)) {
      setCopiedPdfId(selected.id);
      setCopyError('');
    } else {
      setCopyError('Could not copy the PDF link. Use Download PDF instead.');
    }
  };
  const deleteSelected = async () => {
    if (
      !selected ||
      !window.confirm(`Delete “${selected.title}”? Its public link will stop working.`)
    )
      return;
    await remove(selected.id);
  };

  return (
    <section className="flex w-full flex-1 flex-col gap-5 pb-8">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-(--border-subtle) pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-(--text-primary)">Resumes</h1>
          <p className="mt-1 text-sm text-(--text-secondary)">
            Keep a PDF for each role and share the right version with one link.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-(--text-muted)">
            {loading ? 'Loading…' : `${resumes.length} of 20 resumes`}
          </span>
          <button
            type="button"
            onClick={() => setIsUploadOpen(true)}
            disabled={loading || resumes.length >= 20}
            className="inline-flex items-center gap-1.5 rounded-md bg-(--accent-primary) px-3.5 py-2 text-sm font-semibold text-(--accent-primary-text) cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add resume
          </button>
        </div>
      </header>
      {error && !isUploadOpen && (
        <p
          role="alert"
          className="rounded-md border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500"
        >
          {error}
        </p>
      )}
      {!loading && (
        <>
          <nav
            aria-label="Resume role categories"
            className="flex gap-2 overflow-x-auto border-b border-(--border-subtle) pb-3"
          >
            {['All resumes', ...roles].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setRole(item)}
                aria-current={role === item ? 'page' : undefined}
                className={`shrink-0 rounded-md px-3 py-2 text-sm font-medium cursor-pointer ${role === item ? 'bg-(--accent-primary-bg) text-(--accent-primary)' : 'text-(--text-secondary) hover:bg-(--bg-surface-hover)'}`}
              >
                {item}
              </button>
            ))}
          </nav>
          <ResumeVersionTabs items={visible} selectedId={selected?.id} onSelect={setSelectedId} />
        </>
      )}
      {loading ? (
        <ResumesShimmer />
      ) : (
        <ResumePreview
          resume={selected}
          hasResumes={resumes.length > 0}
          busy={busy}
          copied={copiedId === selected?.id}
          pdfCopied={copiedPdfId === selected?.id}
          onCopy={copyLink}
          onCopyPdf={copyPdf}
          copyError={copyError}
          onDelete={deleteSelected}
        />
      )}
      {isUploadOpen && (
        <ResumeUploadDialog
          onClose={() => setIsUploadOpen(false)}
          onUpload={async (form) => {
            const ok = await upload(form);
            if (ok) {
              setRole('All resumes');
              setIsUploadOpen(false);
            }
            return ok;
          }}
          busy={busy}
          count={resumes.length}
          error={error}
        />
      )}
    </section>
  );
}
