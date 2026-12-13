'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface AccountRoleControlProps {
  accountId: string;
  role: string;
  canChange: boolean;
}

export function AccountRoleControl({ accountId, role, canChange }: AccountRoleControlProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const nextRole = role === 'admin' ? 'user' : 'admin';

  async function changeRole() {
    if (
      !window.confirm(
        `${nextRole === 'admin' ? 'Grant admin access to' : 'Remove admin access from'} this account?`
      )
    )
      return;
    setSaving(true);
    setError('');
    try {
      const response = await fetch(`/api/superadmin/accounts/${accountId}/role`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: nextRole }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || 'Could not update role');
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not update role');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="mt-6 rounded-md border border-(--border-subtle) bg-(--bg-surface) p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold">Platform access</h2>
          <p className="mt-1 text-xs text-(--text-secondary)">
            Current role: <span className="font-semibold capitalize">{role}</span>
          </p>
        </div>
        {canChange && (
          <button
            type="button"
            onClick={() => void changeRole()}
            disabled={saving}
            className="cursor-pointer rounded-sm bg-(--accent-primary) px-3 py-2 text-xs font-semibold text-(--accent-primary-text) disabled:opacity-50"
          >
            {saving ? 'Saving...' : nextRole === 'admin' ? 'Make admin' : 'Remove admin access'}
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-3 text-xs text-red-500">
          {error}
        </p>
      )}
      {!canChange && (
        <p className="mt-3 text-xs text-(--text-muted)">Superadmin access is managed separately.</p>
      )}
    </section>
  );
}
