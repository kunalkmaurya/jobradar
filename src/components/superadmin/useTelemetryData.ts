'use client';

import { useCallback, useEffect, useState } from 'react';

export interface TelemetryData {
  available: boolean;
  source: string;
  window: string;
  updatedAt: string;
  counts: Record<string, number>;
  activeUsers: number;
  routeVisits: Array<{ route: string; visits: number; users: number }>;
  events: Array<{ id: string; name: string; outcome: string; source: string; occurredAt: string }>;
}

export function useTelemetryData() {
  const [data, setData] = useState<TelemetryData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const sync = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/superadmin/telemetry', { cache: 'no-store' });
      if (!response.ok) throw new Error('Telemetry data is unavailable. Please try again.');
      setData((await response.json()) as TelemetryData);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to load telemetry');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(sync);
  }, [sync]);

  return { data, error, isLoading, sync };
}
