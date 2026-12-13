'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { SuperAdminNav } from './SuperAdminNav';
import { PanelLeft, PanelLeftClose, X } from 'lucide-react';

interface SuperAdminSidebarProps {
  email: string;
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onClose: () => void;
}

export function SuperAdminSidebar({
  email,
  collapsed,
  onToggle,
  mobileOpen,
  onClose,
}: SuperAdminSidebarProps) {
  const pathname = usePathname();
  useEffect(() => {
    if (!mobileOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [mobileOpen, onClose]);
  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
        />
      )}
      <aside
        aria-label="Super Admin navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-(--border-subtle) bg-(--bg-surface) shadow-xl transition-transform duration-200 md:sticky md:top-0 md:z-10 md:h-screen md:translate-x-0 md:shadow-none ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} ${collapsed ? 'md:w-16' : 'md:w-56'}`}
      >
        <div
          className={`flex h-12 shrink-0 items-center justify-between gap-2 border-b border-(--border-subtle) px-3 ${collapsed ? 'md:justify-center' : ''}`}
        >
          <div className={`flex min-w-0 items-center gap-2.5 ${collapsed ? 'md:hidden' : ''}`}>
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-(--accent-border) bg-(--accent-primary-bg)">
              <Image
                src="/logo.png"
                alt="Job Radar"
                width={20}
                height={20}
                className="h-5 w-5 object-contain"
              />
            </div>
            <div className={collapsed ? 'md:hidden' : ''}>
              <p className="text-xs font-bold uppercase tracking-wider">Control</p>
              <p className="text-[10px] uppercase tracking-wider text-(--text-muted)">
                Super admin
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggle}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={`group hidden h-8 w-8 shrink-0 items-center justify-center rounded-sm transition-colors md:flex ${collapsed ? 'border border-(--accent-border) bg-(--accent-primary-bg) text-(--accent-primary) hover:border-transparent hover:bg-transparent' : 'text-(--text-muted) hover:bg-(--bg-surface-hover) hover:text-(--text-primary)'}`}
          >
            {collapsed ? (
              <>
                <Image
                  src="/logo.png"
                  alt=""
                  width={20}
                  height={20}
                  className="h-5 w-5 object-contain group-hover:hidden group-focus-visible:hidden"
                />
                <PanelLeft className="hidden h-4 w-4 group-hover:block group-focus-visible:block" />
              </>
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="flex h-8 w-8 items-center justify-center rounded-sm hover:bg-(--bg-surface-hover) md:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <SuperAdminNav pathname={pathname} collapsed={collapsed} onClose={onClose} />

        <div className="mt-auto border-t border-(--border-subtle) p-3">
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-full border border-(--accent-border) bg-(--accent-primary-bg) text-xs font-bold text-(--accent-primary) ${collapsed ? 'md:mx-auto' : 'mb-2'}`}
            title={email}
          >
            {email.charAt(0).toUpperCase()}
          </div>
          <p
            className={`text-[10px] uppercase tracking-widest text-(--text-muted) ${collapsed ? 'md:sr-only' : ''}`}
          >
            Signed in as
          </p>
          <p
            className={`mt-1 text-xs font-medium text-(--text-primary) truncate ${collapsed ? 'md:sr-only' : ''}`}
          >
            {email}
          </p>
        </div>
      </aside>
    </>
  );
}
