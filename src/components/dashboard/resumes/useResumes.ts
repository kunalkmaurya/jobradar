'use client';

import { useCallback, useEffect, useState } from 'react';

export type ResumeItem = {
  id: string;
  title: string;
  role: string;
  fileName: string;
  fileSize: number;
  shareToken: string;
  createdAt: string;
};

export function useResumes() {
  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      const response = await fetch('/api/resumes', { cache: 'no-store' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not load resumes');
      const items = result.resumes as ResumeItem[];
      setResumes(items);
      setSelectedId((current) =>
        current && items.some((item) => item.id === current) ? current : items[0]?.id || null
      );
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load resumes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => void refresh(), 0);
    return () => clearTimeout(timer);
  }, [refresh]);

  const upload = async (form: FormData) => {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/resumes', { method: 'POST', body: form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not upload resume');
      const item = result.resume as ResumeItem;
      setResumes((current) => [item, ...current]);
      setSelectedId(item.id);
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not upload resume');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/resumes/${id}`, { method: 'DELETE' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not delete resume');
      const remaining = resumes.filter((item) => item.id !== id);
      setResumes(remaining);
      if (selectedId === id) setSelectedId(remaining[0]?.id || null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not delete resume');
    } finally {
      setBusy(false);
    }
  };

  return { resumes, selectedId, setSelectedId, loading, busy, error, upload, remove };
}
