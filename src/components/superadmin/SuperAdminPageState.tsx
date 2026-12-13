import type { ReactNode } from 'react';
import { useSuperAdminSync } from './SuperAdminToolbar';

interface SuperAdminPageStateProps {
  error: string | null;
  onRefresh: () => Promise<void>;
  children: ReactNode;
}

export function SuperAdminPageState({ error, onRefresh, children }: SuperAdminPageStateProps) {
  useSuperAdminSync(onRefresh);
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-7 py-8 sm:py-10">
      {error ? (
        <div className="p-4 text-sm border border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400 rounded-sm">
          {error}
        </div>
      ) : (
        children
      )}
    </div>
  );
}
