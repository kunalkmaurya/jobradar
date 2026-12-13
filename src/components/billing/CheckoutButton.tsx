'use client';

import { useState } from 'react';

export function CheckoutButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function startCheckout() {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/billing/checkout', { method: 'POST' });
      const result = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !result.url) throw new Error(result.error || 'Checkout unavailable');
      window.location.assign(result.url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Checkout unavailable');
      setBusy(false);
    }
  }

  return (
    <div className="mt-7">
      <button
        type="button"
        onClick={startCheckout}
        disabled={busy}
        className="w-full sm:w-auto rounded-sm bg-(--accent-primary) hover:bg-(--accent-primary-hover) px-5 py-2.5 text-xs font-semibold text-(--accent-primary-text) disabled:opacity-50 transition-colors cursor-pointer"
      >
        {busy ? 'Opening test checkout...' : 'Start 3-day test trial'}
      </button>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
