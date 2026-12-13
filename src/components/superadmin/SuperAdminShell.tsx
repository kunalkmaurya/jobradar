'use client';

import type { ReactNode } from 'react';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Activity, ExternalLink, Menu } from 'lucide-react';
import { SuperAdminSidebar } from './SuperAdminSidebar';
import { SuperAdminToolbar, SuperAdminToolbarProvider } from './SuperAdminToolbar';

interface SuperAdminShellProps {
  email: string;
  children: ReactNode;
}

export function SuperAdminShell({ email, children }: SuperAdminShellProps) {
  const [collapsed, setCollapsed] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const section = pathname.split('/')[2];
  const title = section ? section.charAt(0).toUpperCase() + section.slice(1) : 'Overview';
  return (
    <SuperAdminToolbarProvider>
      <main className="flex h-screen overflow-hidden bg-(--bg-app) text-(--text-primary)">
        <SuperAdminSidebar
          email={email}
          collapsed={collapsed}
          onToggle={() => setCollapsed((value) => !value)}
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="z-30 flex h-12 shrink-0 items-center justify-between gap-4 border-b border-(--border-subtle) bg-(--bg-surface) px-4 sm:px-5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open Super Admin navigation"
                className="md:hidden flex h-8 w-8 items-center justify-center rounded-sm border border-(--border-subtle)"
              >
                <Menu className="h-4 w-4" />
              </button>
              <span className="text-xs text-(--text-muted)">Control center</span>
              <span className="text-xs text-(--border-strong)">/</span>
              <Activity className="h-3.5 w-3.5 text-(--accent-primary)" />
              <span className="text-xs font-semibold text-(--text-primary)">{title}</span>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/admin"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1 rounded-sm border border-(--border-subtle) px-2.5 text-xs font-medium text-(--text-secondary) hover:bg-(--bg-surface-hover)"
              >
                Admin <ExternalLink className="h-3.5 w-3.5" />
              </Link>
              <SuperAdminToolbar />
            </div>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        </div>
      </main>
    </SuperAdminToolbarProvider>
  );
}
