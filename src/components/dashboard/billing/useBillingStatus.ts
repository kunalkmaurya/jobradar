'use client';

import { useCallback, useEffect, useState } from 'react';

export type BillingStatus = {
  enabled: boolean;
  plan: 'pro' | 'trial' | 'free';
  status: string;
  creditsRemaining: number;
  creditsTotal: number;
  dailyRemaining: number;
  dailyTotal: number;
  periodEnd: string | null;
};

export function useBillingStatus() {
  const [billing, setBilling] = useState<BillingStatus | null>(null);
  const refresh = useCallback(async () => {
    try {
      const response = await fetch('/api/billing/status', { cache: 'no-store' });
      if (response.ok) setBilling((await response.json()) as BillingStatus);
    } catch {
      setBilling(null);
    }
  }, []);

  useEffect(() => {
    const start = setTimeout(() => void refresh(), 0);
    const onVisible = () => {
      if (document.visibilityState === 'visible') void refresh();
    };
    window.addEventListener('job-radar:billing-updated', refresh);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearTimeout(start);
      window.removeEventListener('job-radar:billing-updated', refresh);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [refresh]);

  return billing;
}
