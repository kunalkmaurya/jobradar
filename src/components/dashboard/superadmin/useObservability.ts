'use client';

import { useCallback, useEffect, useState } from 'react';

export interface ObservabilityData {
  metrics: {
    totalUsers: number;
    totalJobs: number;
    sharedJobs: number;
    totalWorkspaces: number;
    totalMembers: number;
    newUsersLast7Days: number;
    signInsLast24Hours: number;
    signInsByMethod: Record<string, number>;
    deviceTypes: { Desktop: number; Phone: number; Tablet: number; Unknown: number };
    activityLast7Days: Array<{ date: string; accounts: number; signIns: number }>;
    roles: { user: number; admin: number; superadmin: number };
    health: { serverTime: string; queryDurationMs: number; auditAvailable: boolean };
  };
  recentUsers: Array<{
    id: string;
    email: string;
    name: string | null;
    role: string;
    createdAt: string;
    firstRecordedDevice: string | null;
    lastSignInDevice: string | null;
  }>;
  accounts: ObservabilityData['recentUsers'];
  recentSignIns: Array<{
    id: string;
    email: string;
    method: string;
    ipAddress: string | null;
    device: string | null;
    createdAt: string;
  }>;
}

export function useObservability() {
  const [data, setData] = useState<ObservabilityData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/superadmin/observability');
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error(result.error?.message || 'Request failed');
      setData(result.data);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to load data');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(refresh);
  }, [refresh]);

  return { data, error, isLoading, refresh };
}
