import { AdminOpportunitiesPage } from '@/components/admin/AdminOpportunitiesPage';
import { getAdminJobs } from '@/lib/adminData';

export const instant = false;

export default async function OpportunitiesPage() {
  return <AdminOpportunitiesPage jobs={await getAdminJobs()} />;
}
