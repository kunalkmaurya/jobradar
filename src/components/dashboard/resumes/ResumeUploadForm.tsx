'use client';

import { useRef, useState, type FormEvent } from 'react';
import { Upload } from 'lucide-react';
import { DEFAULT_RESUME_ROLES, MAX_RESUME_BYTES } from '@/lib/resumeConfig';

export function ResumeUploadForm({
  onUpload,
  busy,
  count,
}: {
  onUpload: (form: FormData) => Promise<boolean>;
  busy: boolean;
  count: number;
}) {
  const [title, setTitle] = useState('');
  const [role, setRole] = useState('Frontend');
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  const chooseFile = (next: File | null) => {
    setFileError('');
    if (!next) {
      setFile(null);
      return;
    }
    if (next.type !== 'application/pdf' || next.size > MAX_RESUME_BYTES || next.size === 0) {
      setFile(null);
      setFileError('Choose a PDF smaller than 2 MB.');
      return;
    }
    setFile(next);
    if (!title) setTitle(next.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' '));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file || !title.trim() || !role.trim()) return;
    const form = new FormData();
    form.set('file', file);
    form.set('title', title.trim());
    form.set('role', role.trim());
    if (await onUpload(form)) {
      setTitle('');
      setFile(null);
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <h2 id="resume-upload-title" className="pr-8 text-lg font-semibold text-(--text-primary)">
          Add a resume
        </h2>
        <p className="mt-1 text-xs text-(--text-secondary)">
          PDF only, up to 2 MB. Keep up to 20 versions.
        </p>
      </div>
      <label className="block text-xs font-medium text-(--text-secondary)">
        PDF file
        <input
          ref={fileInput}
          type="file"
          accept="application/pdf,.pdf"
          required
          onChange={(event) => chooseFile(event.target.files?.[0] || null)}
          className="mt-1.5 block w-full text-xs text-(--text-primary) file:mr-3 file:rounded-md file:border file:border-(--border-subtle) file:bg-(--bg-app) file:px-3 file:py-2 file:text-xs file:font-medium file:text-(--text-primary)"
        />
      </label>
      <label className="block text-xs font-medium text-(--text-secondary)">
        Resume name
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
          maxLength={120}
          placeholder="Frontend engineer resume"
          className="mt-1.5 h-10 w-full rounded-md border border-(--border-subtle) bg-(--bg-app) px-3 text-sm text-(--text-primary) focus-visible:outline-(--border-focus)"
        />
      </label>
      <label className="block text-xs font-medium text-(--text-secondary)">
        Role category
        <input
          value={role}
          onChange={(event) => setRole(event.target.value)}
          list="resume-role-suggestions"
          required
          maxLength={80}
          placeholder="Frontend"
          className="mt-1.5 h-10 w-full rounded-md border border-(--border-subtle) bg-(--bg-app) px-3 text-sm text-(--text-primary) focus-visible:outline-(--border-focus)"
        />
        <datalist id="resume-role-suggestions">
          {DEFAULT_RESUME_ROLES.map((item) => (
            <option key={item} value={item} />
          ))}
        </datalist>
      </label>
      {fileError && (
        <p role="alert" className="text-xs text-red-500">
          {fileError}
        </p>
      )}
      <button
        type="submit"
        disabled={busy || !file || count >= 20}
        className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-(--accent-primary) px-4 py-2.5 text-sm font-semibold text-(--accent-primary-text) disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Upload className="h-4 w-4" aria-hidden="true" />
        {busy ? 'Uploading…' : 'Upload resume'}
      </button>
    </form>
  );
}
