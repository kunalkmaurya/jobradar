import { Check, Copy, Download, ExternalLink, FileText, Trash2 } from 'lucide-react';
import type { ResumeItem } from './useResumes';

type Props = {
  resume?: ResumeItem;
  hasResumes: boolean;
  busy: boolean;
  copied: boolean;
  pdfCopied: boolean;
  onCopy: () => void;
  onCopyPdf: () => void;
  copyError: string;
  onDelete: () => void;
};

export function ResumePreview({
  resume,
  hasResumes,
  busy,
  copied,
  pdfCopied,
  onCopy,
  onCopyPdf,
  copyError,
  onDelete,
}: Props) {
  return (
    <div className="flex min-h-[calc(100vh-15rem)] min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-(--border-subtle) bg-(--bg-surface)">
      {resume ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-(--border-subtle) px-4 py-3">
            <div className="flex min-w-0 items-center gap-2">
              <FileText className="h-4 w-4 shrink-0 text-(--accent-primary)" aria-hidden="true" />
              <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold text-(--text-primary)">
                  {resume.title}
                </h2>
                <p className="truncate text-xs text-(--text-muted)">{resume.fileName}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`/api/resumes/${resume.id}/file?download=1`}
                download={resume.fileName}
                className="inline-flex items-center gap-1.5 rounded-md border border-(--border-subtle) px-3 py-2 text-xs font-medium text-(--text-primary) hover:bg-(--bg-surface-hover)"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download PDF
              </a>
              <button
                type="button"
                onClick={onCopyPdf}
                className="inline-flex items-center gap-1.5 rounded-md border border-(--border-subtle) px-3 py-2 text-xs font-medium text-(--text-primary) hover:bg-(--bg-surface-hover) cursor-pointer"
              >
                {pdfCopied ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {pdfCopied ? 'PDF link copied' : 'Copy PDF link'}
              </button>
              <button
                type="button"
                onClick={onCopy}
                className="inline-flex items-center gap-1.5 rounded-md border border-(--border-subtle) px-3 py-2 text-xs font-medium text-(--text-primary) hover:bg-(--bg-surface-hover) cursor-pointer"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {copied ? 'Link copied' : 'Copy public link'}
              </button>
              <a
                href={`/resume/${resume.shareToken}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-(--border-subtle) px-3 py-2 text-xs font-medium text-(--text-primary) hover:bg-(--bg-surface-hover)"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                Open link
              </a>
              <button
                type="button"
                onClick={onDelete}
                disabled={busy}
                aria-label={`Delete ${resume.title}`}
                className="rounded-md border border-(--border-subtle) p-2 text-(--text-muted) hover:text-red-500 disabled:opacity-50 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
          {copyError && (
            <p
              role="alert"
              className="border-b border-(--border-subtle) px-4 py-2 text-xs text-(--text-secondary)"
            >
              {copyError}
            </p>
          )}
          <iframe
            key={resume.id}
            title={`${resume.title} PDF preview`}
            src={`/api/resumes/${resume.id}/file`}
            className="min-h-[calc(100vh-19rem)] w-full flex-1 border-0 bg-white"
          />
        </>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
          <FileText className="h-8 w-8 text-(--text-muted)" aria-hidden="true" />
          <h2 className="text-base font-semibold text-(--text-primary)">
            {hasResumes ? 'No resumes in this category' : 'Your resume library is empty'}
          </h2>
          <p className="max-w-sm text-sm text-(--text-secondary)">
            {hasResumes
              ? 'Choose another role category to view a resume.'
              : 'Upload a PDF to preview it here and get a shareable public link.'}
          </p>
        </div>
      )}
    </div>
  );
}
