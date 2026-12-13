'use client';

import type { ReactNode } from 'react';
import { useState } from 'react';
import { BriefcaseBusiness, Menu } from 'lucide-react';
import { AdminSidebar } from './AdminSidebar';
import { AdminToolbar } from './AdminToolbar';

export function AdminShell({ email, children }: { email: string; children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-(--bg-app) text-(--text-primary)">
      <AdminSidebar
        email={email}
        collapsed={collapsed}
        onToggle={() => setCollapsed((value) => !value)}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="z-30 flex h-12 shrink-0 items-center justify-between gap-4 border-b border-(--border-subtle) bg-(--bg-surface) px-4 sm:px-5">
          <div className="flex min-w-0 items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin navigation"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-(--border-subtle) md:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-(--text-muted)">Workspace</span>
            <span className="text-(--border-strong)">/</span>
            <BriefcaseBusiness className="h-3.5 w-3.5 text-(--accent-primary)" />
            <span className="font-semibold">Admin</span>
          </div>
          <AdminToolbar />
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
