'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useTransition,
} from 'react';
import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { Moon, RefreshCw, Sun } from 'lucide-react';

type SyncHandler = () => Promise<void>;
const SyncContext = createContext<(handler: SyncHandler) => () => void>(() => () => {});

export function useSuperAdminSync(handler: SyncHandler) {
  const register = useContext(SyncContext);
  useEffect(() => register(handler), [handler, register]);
}

export function SuperAdminToolbarProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const handler = useRef<SyncHandler | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [refreshPending, startRefresh] = useTransition();

  const register = useCallback((next: SyncHandler) => {
    handler.current = next;
    return () => {
      if (handler.current === next) handler.current = null;
    };
  }, []);

  async function sync() {
    if (syncing || refreshPending) return;
    if (!handler.current) {
      startRefresh(() => router.refresh());
      return;
    }
    setSyncing(true);
    try {
      await handler.current();
    } finally {
      setSyncing(false);
    }
  }

  return (
    <SyncContext.Provider value={register}>
      <ToolbarContext.Provider value={{ sync, syncing: syncing || refreshPending }}>
        {children}
      </ToolbarContext.Provider>
    </SyncContext.Provider>
  );
}

const ToolbarContext = createContext<{ sync: () => Promise<void>; syncing: boolean }>({
  sync: async () => {},
  syncing: false,
});

export function SuperAdminToolbar() {
  const { sync, syncing } = useContext(ToolbarContext);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  useEffect(() => {
    void Promise.resolve().then(() => {
      const saved = localStorage.getItem('theme');
      setTheme(saved === 'dark' ? 'dark' : 'light');
      document.documentElement.setAttribute('data-theme', saved === 'dark' ? 'dark' : 'light');
    });
  }, []);
  function toggleTheme() {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    localStorage.setItem('theme', next);
    document.documentElement.setAttribute('data-theme', next);
  }
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => void sync()}
        disabled={syncing}
        className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-(--border-subtle) px-2.5 text-xs font-semibold hover:bg-(--bg-surface-hover) disabled:opacity-60"
        aria-label="Sync latest data"
      >
        <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
        <span className="hidden sm:inline">{syncing ? 'Syncing…' : 'Sync latest'}</span>
      </button>
      <button
        type="button"
        onClick={toggleTheme}
        className="flex h-8 w-8 items-center justify-center rounded-sm border border-(--border-subtle) hover:bg-(--bg-surface-hover)"
        aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
      >
        {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
      </button>
    </div>
  );
}
