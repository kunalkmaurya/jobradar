import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { getSessionFromCookies } from '@/lib/auth';
import { AdminShell } from '@/components/admin/AdminShell';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getSessionFromCookies();
  if (session?.role !== 'admin' && session?.role !== 'superadmin') redirect('/dashboard');
  return <AdminShell email={session.email}>{children}</AdminShell>;
}
