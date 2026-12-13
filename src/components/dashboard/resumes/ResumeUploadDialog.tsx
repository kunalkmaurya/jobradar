'use client';

import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { ResumeUploadForm } from './ResumeUploadForm';

type Props = {
  onClose: () => void;
  onUpload: (form: FormData) => Promise<boolean>;
  busy: boolean;
  count: number;
  error: string;
};

export function ResumeUploadDialog({ onClose, onUpload, busy, count, error }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => {
      if (element?.open) element.close();
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      aria-labelledby="resume-upload-title"
      className="m-auto max-h-[90vh] w-[min(92vw,480px)] overflow-y-auto rounded-xl border border-(--border-subtle) bg-(--bg-surface) p-6 text-(--text-primary) shadow-xl backdrop:bg-black/60"
    >
      <button
        type="button"
        onClick={() => dialog.current?.close()}
        aria-label="Close upload dialog"
        className="absolute right-4 top-4 rounded-md p-1.5 text-(--text-muted) hover:bg-(--bg-surface-hover) hover:text-(--text-primary) cursor-pointer"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
      <ResumeUploadForm onUpload={onUpload} busy={busy} count={count} />
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-500">
          {error}
        </p>
      )}
    </dialog>
  );
}
