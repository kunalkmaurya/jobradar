'use client';

import Link from 'next/link';
import {
  Activity,
  BarChart3,
  Globe2,
  Server,
  ShieldCheck,
  Users,
  BriefcaseBusiness,
} from 'lucide-react';

const links = [
  { href: '/superadmin', label: 'Overview', icon: Activity },
  { href: '/superadmin/jobs', label: 'Job cleanup', icon: BriefcaseBusiness },
  { href: '/superadmin/accounts', label: 'Accounts', icon: Users },
  { href: '/superadmin/access', label: 'Access activity', icon: ShieldCheck },
  { href: '/superadmin/usage', label: 'Usage', icon: BarChart3 },
  { href: '/superadmin/demographics', label: 'Demographics', icon: Globe2 },
  { href: '/superadmin/operations', label: 'Operations', icon: Server },
];

interface SuperAdminNavProps {
  pathname: string;
  collapsed: boolean;
  onClose: () => void;
}

export function SuperAdminNav({ pathname, collapsed, onClose }: SuperAdminNavProps) {
  return (
    <nav className="mt-2 space-y-1 px-2">
      {links.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          onClick={onClose}
          aria-current={
            pathname === href ||
            (href === '/superadmin/accounts' && pathname.startsWith('/superadmin/accounts/'))
              ? 'page'
              : undefined
          }
          title={collapsed ? label : undefined}
          className={`h-9 px-2.5 flex items-center gap-2.5 rounded-sm text-xs font-medium transition-colors ${collapsed ? 'md:justify-center' : ''} ${pathname === href || (href === '/superadmin/accounts' && pathname.startsWith('/superadmin/accounts/')) ? 'bg-(--accent-primary-bg) text-(--accent-primary)' : 'text-(--text-secondary) hover:bg-(--bg-surface-hover) hover:text-(--text-primary)'}`}
        >
          <Icon className="w-4 h-4 shrink-0" />
          <span className={collapsed ? 'md:sr-only' : ''}>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
