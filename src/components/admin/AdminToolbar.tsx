'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Moon, RefreshCw, Sun } from 'lucide-react';

export function AdminToolbar() {
  const router = useRouter();
  const [syncing, startSync] = useTransition();
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    void Promise.resolve().then(() => {
      const saved = localStorage.getItem('theme');
      setTheme(saved === 'dark' ? 'dark' : 'light');
    });
  }, []);

  function toggleTheme() {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    localStorage.setItem('theme', next);
    document.documentElement.dataset.theme = next;
    document.documentElement.classList.remove('dark', 'light');
    document.documentElement.classList.add(next);
  }

  return (
    <div className="flex shrink-0 items-center gap-2">
      <button
        type="button"
        onClick={() => startSync(() => router.refresh())}
        disabled={syncing}
        aria-label="Sync latest data"
        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-sm border border-(--border-subtle) px-2.5 text-xs font-semibold text-(--text-secondary) hover:bg-(--bg-surface-hover) disabled:opacity-60"
      >
        <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
        <span className="hidden sm:inline">{syncing ? 'Syncing...' : 'Sync latest'}</span>
      </button>
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm border border-(--border-subtle) text-(--text-secondary) hover:bg-(--bg-surface-hover)"
      >
        {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
      </button>
    </div>
  );
}
