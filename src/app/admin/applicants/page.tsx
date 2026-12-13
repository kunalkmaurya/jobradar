import { AdminApplications } from '@/components/admin/AdminApplications';
import { getAdminApplications } from '@/lib/adminData';

export const instant = false;

export default async function ApplicantsPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-7">
      <AdminApplications applications={await getAdminApplications()} />
    </div>
  );
}
