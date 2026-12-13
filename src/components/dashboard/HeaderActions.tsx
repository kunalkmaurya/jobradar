'use client';

import React from 'react';
import { Sun, Moon, Download, Plus, ExternalLink } from 'lucide-react';
import { CreditHeaderLink } from './billing/CreditHeaderLink';

export interface HeaderActionsProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onExportCSV: () => void;
  onOpenAddJob: () => void;
  isSuperAdmin: boolean;
  isAdmin: boolean;
}

export function HeaderActions({
  theme,
  onToggleTheme,
  onExportCSV,
  onOpenAddJob,
  isSuperAdmin,
  isAdmin,
}: HeaderActionsProps) {
  return (
    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
      <CreditHeaderLink />
      {isAdmin && (
        <a
          href="/admin"
          target="_blank"
          rel="noopener noreferrer"
          title="Launch admin dashboard in a new tab"
          className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-(--border-subtle) bg-(--bg-surface) px-2.5 text-xs font-medium text-(--text-secondary) hover:bg-(--bg-surface-hover) hover:text-(--text-primary)"
        >
          <span className="hidden sm:inline">Admin</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      )}
      {isSuperAdmin && (
        <a
          href="/superadmin"
          target="_blank"
          rel="noopener noreferrer"
          title="Launch superadmin dashboard in a new tab"
          className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-(--border-subtle) bg-(--bg-surface) px-2.5 text-xs font-medium text-(--text-secondary) transition-colors hover:border-(--border-strong) hover:bg-(--bg-surface-hover) hover:text-(--text-primary)"
        >
          <span className="hidden sm:inline">Superadmin</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      )}
      <button
        onClick={onExportCSV}
        title="Export CSV"
        aria-label="Export CSV"
        className="h-8 w-8 sm:w-auto p-0 sm:px-2.5 flex items-center justify-center gap-1.5 border border-(--border-subtle) bg-(--bg-surface) hover:bg-(--bg-surface-hover) hover:border-(--border-strong) text-xs font-medium text-(--text-secondary) hover:text-(--text-primary) transition-colors cursor-pointer rounded-sm shrink-0"
      >
        <Download className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Export</span>
      </button>

      <div className="hidden sm:block h-4 w-px bg-(--border-subtle) mx-0.5" />

      <button
        onClick={onToggleTheme}
        title={theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
        aria-label="Toggle theme"
        className="h-8 w-8 flex items-center justify-center border border-(--border-subtle) bg-(--bg-surface) hover:bg-(--bg-surface-hover) hover:border-(--border-strong) text-(--text-secondary) hover:text-(--text-primary) transition-colors cursor-pointer rounded-sm shrink-0"
      >
        {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
      </button>

      <button
        onClick={onOpenAddJob}
        className="inline-flex items-center gap-1.5 h-8 px-3 bg-(--accent-primary) hover:bg-(--accent-primary-hover) active:bg-(--accent-primary-active) text-(--accent-primary-text) text-xs font-semibold rounded-sm shadow-xs transition-colors cursor-pointer shrink-0"
      >
        <Plus className="w-3.5 h-3.5" />
        <span>Add</span>
      </button>
    </div>
  );
}
