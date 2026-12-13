import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { getAdminOverview } from '@/lib/adminData';

export const instant = false;

export default async function AdminPage() {
  return <AdminDashboard stats={await getAdminOverview()} />;
}
