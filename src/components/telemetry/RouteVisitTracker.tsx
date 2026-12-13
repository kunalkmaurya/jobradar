'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { isTrackableRoute } from '@/lib/trackableRoutes';

export function RouteVisitTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (!pathname || !isTrackableRoute(pathname)) return;
    void fetch('/api/telemetry/route', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ route: pathname }),
      keepalive: true,
    });
  }, [pathname]);
  return null;
}
