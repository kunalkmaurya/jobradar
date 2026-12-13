import { getAdminJobs } from '@/lib/adminData';
import { SuperAdminJobs } from '@/components/superadmin/SuperAdminJobs';

export default async function JobsPage() {
  const jobs = await getAdminJobs();
  return <SuperAdminJobs jobs={jobs} />;
}
