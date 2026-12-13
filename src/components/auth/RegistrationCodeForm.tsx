'use client';

import type { FormEvent } from 'react';
import { ArrowRight, Loader2, Mail } from 'lucide-react';

interface Props {
  email: string;
  code: string;
  onCodeChange: (code: string) => void;
  onVerify: (event: FormEvent) => void;
  onResend: () => void;
  onBack: () => void;
  loading: boolean;
  error: string | null;
}

export function RegistrationCodeForm({
  email,
  code,
  onCodeChange,
  onVerify,
  onResend,
  onBack,
  loading,
  error,
}: Props) {
  return (
    <form onSubmit={onVerify} className="space-y-4 text-xs">
      <div className="rounded-sm border border-(--accent-border) bg-(--accent-primary-bg) p-4 text-(--text-primary)">
        <Mail className="mb-2 h-5 w-5 text-(--accent-primary)" />
        <p className="font-semibold">Check your email</p>
        <p className="mt-1 text-(--text-secondary)">
          Enter the six-digit code sent to {email}. It expires in 10 minutes.
        </p>
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-sm border border-(--border-subtle) p-3 text-(--text-secondary)"
        >
          {error}
        </p>
      )}
      <label
        htmlFor="registration-code"
        className="block text-[10px] font-semibold uppercase text-(--text-muted)"
      >
        Verification code
      </label>
      <input
        id="registration-code"
        value={code}
        onChange={(event) => onCodeChange(event.target.value.replace(/\D/g, '').slice(0, 6))}
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        maxLength={6}
        required
        autoFocus
        className="h-12 w-full rounded-sm border border-(--border-subtle) bg-(--bg-app) text-center text-xl tracking-[0.4em] text-(--text-primary) focus:border-(--border-focus) focus:outline-none"
      />
      <button
        type="submit"
        disabled={loading || code.length !== 6}
        className="flex h-10 w-full items-center justify-center gap-2 rounded-sm bg-(--accent-primary) font-semibold text-(--accent-primary-text) disabled:opacity-60"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <ArrowRight className="h-4 w-4" />
        )}{' '}
        Verify and create account
      </button>
      <div className="flex justify-between text-(--accent-primary)">
        <button type="button" onClick={onBack} disabled={loading} className="hover:underline">
          Change details
        </button>
        <button
          type="button"
          onClick={onResend}
          disabled={loading}
          className="hover:underline disabled:opacity-60"
        >
          Send a new code
        </button>
      </div>
    </form>
  );
}
