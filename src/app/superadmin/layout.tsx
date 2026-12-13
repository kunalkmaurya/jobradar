import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { SuperAdminShell } from '@/components/superadmin';
import { getSessionFromCookies } from '@/lib/auth';

export const instant = false;

export default async function SuperAdminLayout({ children }: { children: ReactNode }) {
  const session = await getSessionFromCookies();
  if (session?.role !== 'superadmin') redirect('/dashboard');

  return <SuperAdminShell email={session.email}>{children}</SuperAdminShell>;
}
