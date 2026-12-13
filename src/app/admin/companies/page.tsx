import { AdminCompanyOverview } from '@/components/admin/AdminCompanyOverview';
import { getAdminApplications, getAdminJobs } from '@/lib/adminData';

export const instant = false;

export default async function CompaniesPage() {
  const [jobs, applications] = await Promise.all([getAdminJobs(), getAdminApplications()]);
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-7">
      <AdminCompanyOverview jobs={jobs} applications={applications} />
    </div>
  );
}
