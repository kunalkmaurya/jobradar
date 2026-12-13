'use client';

import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useBillingStatus } from '../billing/useBillingStatus';

interface AddJobAutoFetchTabProps {
  onSuccess: () => Promise<void>;
  onClose: () => void;
}

export function AddJobAutoFetchTab({ onSuccess, onClose }: AddJobAutoFetchTabProps) {
  const [fetchUrl, setFetchUrl] = useState('');
  const [isScraping, setIsScraping] = useState(false);
  const billing = useBillingStatus();
  const canExtract =
    !billing?.enabled ||
    (billing.plan !== 'free' && billing.dailyRemaining > 0 && billing.creditsRemaining > 0);

  const handleAutoFetch = async () => {
    if (!fetchUrl) return;
    setIsScraping(true);
    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ link: fetchUrl }),
      });
      const json = await res.json();
      if (json.success) {
        await onSuccess();
        window.dispatchEvent(new Event('job-radar:billing-updated'));
        onClose();
        setFetchUrl('');
      } else {
        alert(json.error?.message || 'Failed to extract job details.');
      }
    } catch (err) {
      console.error('Auto fetch failed:', err);
    } finally {
      setIsScraping(false);
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-xs text-(--text-secondary) leading-relaxed">
        Paste any job URL from Workday, Greenhouse, Lever, LinkedIn, or company career sites.
      </p>
      {billing?.enabled && (
        <p className="rounded-sm border border-(--accent-border) bg-(--accent-primary-bg)/50 px-3 py-2 text-xs text-(--text-secondary)">
          {billing.plan !== 'free'
            ? `${billing.dailyRemaining} AI captures left today · ${billing.creditsRemaining} ${billing.plan === 'trial' ? 'in your trial' : 'this billing period'}`
            : 'An active Pro subscription is required for AI extraction.'}{' '}
          <Link
            href="/dashboard?tab=billing"
            onClick={onClose}
            className="font-semibold text-(--accent-primary) hover:underline"
          >
            View billing
          </Link>
        </p>
      )}
      <input
        type="url"
        placeholder="https://..."
        value={fetchUrl}
        onChange={(e) => setFetchUrl(e.target.value)}
        className="w-full h-8 px-3 text-xs border border-(--border-subtle) bg-(--bg-app) text-(--text-primary) placeholder-(--text-muted) rounded-sm focus:outline-none focus:border-(--border-focus) focus:ring-2 focus:ring-(--accent-primary)/20 transition-all"
      />
      <button
        onClick={handleAutoFetch}
        disabled={!fetchUrl || isScraping || !canExtract}
        className="w-full h-8 flex items-center justify-center gap-2 bg-(--accent-primary) hover:bg-(--accent-primary-hover) disabled:opacity-50 text-(--accent-primary-text) text-xs font-semibold rounded-sm transition-colors shadow-xs cursor-pointer"
      >
        <Sparkles className={`w-3.5 h-3.5 ${isScraping ? 'animate-spin' : ''}`} />
        <span>{isScraping ? 'Extracting...' : 'Extract'}</span>
      </button>
    </div>
  );
}
