'use client';

import { useEffect, useRef } from 'react';
import { Download, X } from 'lucide-react';

interface ExportConfirmModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ExportConfirmModal({ isOpen, onConfirm, onCancel }: ExportConfirmModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onCancel}
      className="m-auto w-[min(92vw,420px)] rounded-md border border-(--border-subtle) bg-(--bg-surface) p-0 text-(--text-primary) shadow-xl backdrop:bg-black/60"
    >
      <div className="space-y-5 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold">Export jobs?</h2>
            <p className="mt-2 text-sm text-(--text-secondary)">
              Download your jobs as a CSV file?
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close export confirmation"
            className="cursor-pointer text-(--text-muted) hover:text-(--text-primary)"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex justify-end gap-2 border-t border-(--border-subtle) pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded-sm border border-(--border-subtle) px-4 py-2 text-sm font-medium text-(--text-secondary) hover:bg-(--bg-surface-hover)"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-(--accent-primary) px-4 py-2 text-sm font-semibold text-(--accent-primary-text) hover:bg-(--accent-primary-hover)"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
        </div>
      </div>
    </dialog>
  );
}
